const DEFAULT_LOCALE = 'id-ID'

type DateInput = string | number | Date | null | undefined
type NumberInput = number | string | null | undefined

function toDate(value: DateInput): Date | null {
  if (value === null || value === undefined || value === '') return null

  const date = value instanceof Date ? value : new Date(value)

  return Number.isNaN(date.getTime()) ? null : date
}

export function formatDate(value: DateInput): string {
  const date = toDate(value)

  if (!date) return '-'

  return new Intl.DateTimeFormat(DEFAULT_LOCALE, {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(date)
}

export function formatDateTime(value: DateInput): string {
  const date = toDate(value)

  if (!date) return '-'

  return new Intl.DateTimeFormat(DEFAULT_LOCALE, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}

export function formatNumber(value: NumberInput, options?: Intl.NumberFormatOptions): string {
  if (value === null || value === undefined || value === '') return '-'

  const number = typeof value === 'number' ? value : Number(value)

  if (Number.isNaN(number)) return '-'

  return new Intl.NumberFormat(DEFAULT_LOCALE, options).format(number)
}

export function formatCurrency(value: NumberInput): string {
  if (value === null || value === undefined || value === '') return '-'

  const number = typeof value === 'number' ? value : Number(value)

  if (Number.isNaN(number)) return '-'

  return new Intl.NumberFormat(DEFAULT_LOCALE, {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(number)
}
