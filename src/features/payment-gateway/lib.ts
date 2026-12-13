import type { DocumentDownload, DocumentUpload, GatewayFormValues } from './types'

export const gatewayDefaults: GatewayFormValues = {
  enabled: false,
  environment: 'sandbox',
  merchantCode: '',
  apiKey: '',
  callbackUrl: '',
  returnUrl: ''
}

export async function readGatewayDocument(file: File): Promise<DocumentUpload> {
  if (!['application/pdf', 'image/png', 'image/jpeg'].includes(file.type) || !file.size || file.size > 5 * 1024 * 1024)
    throw new Error('Pilih PDF, JPG, atau PNG maksimal 5 MB.')

  const bytes = new Uint8Array(await file.arrayBuffer())
  let binary = ''

  for (let offset = 0; offset < bytes.length; offset += 8192) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192))
  }

  return { name: file.name, mime: file.type, base64: btoa(binary) }
}

export function downloadGatewayDocument(file: DocumentDownload) {
  const bytes = Uint8Array.from(atob(file.base64), char => char.charCodeAt(0))
  const url = URL.createObjectURL(new Blob([bytes], { type: file.mime }))
  const link = document.createElement('a')

  link.href = url
  link.download = file.name
  link.click()
  URL.revokeObjectURL(url)
}
