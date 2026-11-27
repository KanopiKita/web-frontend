export interface CsvColumn<T> {
  header: string
  value: (row: T) => unknown
}

function escapeCsvValue(value: unknown): string {
  if (value === null || value === undefined) return ''

  const text = String(value)

  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }

  return text
}

/**
 * Build a CSV string with a UTF-8 BOM so Excel opens it correctly.
 */
export function toCsv<T>(rows: T[], columns: CsvColumn<T>[]): string {
  const header = columns.map(column => escapeCsvValue(column.header)).join(',')
  const body = rows.map(row => columns.map(column => escapeCsvValue(column.value(row))).join(','))
  const lines = [header, ...body].join('\r\n')

  return `\uFEFF${lines}`
}

export function downloadCsv<T>(filename: string, rows: T[], columns: CsvColumn<T>[]): void {
  if (typeof window === 'undefined') return

  const blob = new Blob([toCsv(rows, columns)], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 0)
}
