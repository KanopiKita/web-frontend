import type { CertificateDto, CertificateMethodologyChip, CertificateRow } from './types'

export const CARBON_METHODOLOGY_CHIPS: readonly CertificateMethodologyChip[] = [
  { label: 'Data pengukuran belum tersedia', bg: '#E7F3EC', color: '#176B4D' },
  { label: 'Verifikasi Sertifikat Digital Aktif', bg: '#E8F2FA', color: '#3478C0' }
]

export function formatCarbonOffset(value: number | null): string {
  return value == null ? 'Belum tersedia' : `${value} Ton CO₂e`
}

export function toCertificateRow(dto: CertificateDto): CertificateRow {
  return {
    id: dto.certificate_no,
    recipient: dto.adopter_name,
    treeCode: dto.tree_code,
    species: dto.species,
    area: dto.area,
    carbonOffset: formatCarbonOffset(dto.carbon_co2e_tonnes),
    issuedDate: new Date(dto.issued_at).toLocaleDateString('id-ID'),
    status: dto.status
  }
}
