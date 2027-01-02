export const DOCUMENT_TYPES = {
  PDF: { label: 'PDF', mime: 'application/pdf', extension: '.pdf' },
  DOC: { label: 'DOC', mime: 'application/msword', extension: '.doc' },
  DOCX: {
    label: 'DOCX',
    mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    extension: '.docx'
  },
  XLS: { label: 'XLS', mime: 'application/vnd.ms-excel', extension: '.xls' },
  XLSX: {
    label: 'XLSX',
    mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    extension: '.xlsx'
  },
  PPT: { label: 'PPT', mime: 'application/vnd.ms-powerpoint', extension: '.ppt' },
  PPTX: {
    label: 'PPTX',
    mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    extension: '.pptx'
  },
  JPG: { label: 'JPG', mime: 'image/jpeg', extension: '.jpg' },
  PNG: { label: 'PNG', mime: 'image/png', extension: '.png' },
  WEBP: { label: 'WEBP', mime: 'image/webp', extension: '.webp' },
  ZIP: { label: 'ZIP', mime: 'application/zip', extension: '.zip' }
} as const

export type DocumentTypeCode = keyof typeof DOCUMENT_TYPES

export const DOCUMENT_TYPE_CODES = Object.keys(DOCUMENT_TYPES) as DocumentTypeCode[]

export function documentTypeLabel(type: string): string {
  return DOCUMENT_TYPES[type as DocumentTypeCode]?.label ?? type
}

export function documentTypeLabels(types: string[]): string {
  return types.map(documentTypeLabel).join(', ')
}

export function documentTypeMimes(types: string[]): string[] {
  return types
    .map(type => DOCUMENT_TYPES[type as DocumentTypeCode]?.mime)
    .filter(Boolean) as string[]
}

export function documentTypeAccept(types: string[]): string {
  const items = types.flatMap(type => {
    const definition = DOCUMENT_TYPES[type as DocumentTypeCode]

    if (!definition) return []

    return [definition.extension, definition.mime]
  })

  return Array.from(new Set(items)).join(',')
}

export function normalizeDocumentMime(mime: string): string {
  const normalized = (mime || '').trim().toLowerCase()

  return normalized === 'image/jpg' ? 'image/jpeg' : normalized
}

export function isDocumentMimeAllowed(mime: string, allowedTypes: string[]): boolean {
  const normalized = normalizeDocumentMime(mime)

  return documentTypeMimes(allowedTypes).includes(normalized)
}
