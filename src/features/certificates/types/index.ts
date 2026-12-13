import type { FormEventHandler } from 'react'

/** Certificate record returned by `GET /certificates`. */
export interface CertificateDto {
  certificate_no: string
  issued_at: string
  status: string
  adopter_name: string
  tree_code: string
  species: string
  area: string
  carbon_co2e_tonnes: number | null
}

/** Verification payload returned by `GET /certificates/verify/:token`. */
export interface CertificateVerificationDto {
  valid: boolean
  status: string
  certificate_no: string
  issued_at: string
  tree_code: string
  species: string
  area: string
  adopter_name: string
}

/** Row model consumed by the certificates table. */
export interface CertificateRow {
  id: string
  recipient: string
  treeCode: string
  species: string
  area: string
  carbonOffset: string
  issuedDate: string
  status: string
}

export interface CertificateMethodologyChip {
  label: string
  bg: string
  color: string
}

export interface CertificateTableProps {
  rows: CertificateRow[]
  loading: boolean
  onValidate: (certificate: CertificateRow) => void
  onPreview: (certificate: CertificateRow) => void
}

export interface CertificateVerificationCardProps {
  input: string
  verifying: boolean
  result: CertificateVerificationDto | null
  error: string | null
  onInputChange: (value: string) => void
  onSubmit: FormEventHandler<HTMLFormElement>
}

export interface CertificatePreviewDialogProps {
  certificate: CertificateRow | null
  onClose: () => void
  onPrint: () => void
}

export interface CertificatesPageState {
  rows: CertificateRow[]
  loading: boolean
  verifyInput: string
  verifying: boolean
  verifyResult: CertificateVerificationDto | null
  verifyError: string | null
  previewCert: CertificateRow | null
  setVerifyInput: (value: string) => void
  submitVerification: FormEventHandler<HTMLFormElement>
  validateRow: (certificate: CertificateRow) => void
  openPreview: (certificate: CertificateRow) => void
  closePreview: () => void
}
