import type { CsvColumn } from '@/utils/csv'

import type {
  OrganizationDto,
  OrganizationFormValues,
  OrganizationInput,
  OrganizationMemberDto,
  OrganizationMemberFormValues,
  OrganizationMemberRoleOption,
  OrganizationMemberRow,
  OrganizationTypeOption
} from './types'

export const ORGANIZATION_TYPE_OPTIONS: OrganizationTypeOption[] = [
  { value: 'COMMUNITY', label: 'COMMUNITY — Masyarakat Adat / Kelompok Tani Hutan' },
  { value: 'NGO', label: 'NGO — Yayasan / Lembaga Konservasi' },
  { value: 'CORPORATE', label: 'CORPORATE — Mitra CSR Korporasi' },
  { value: 'GOVERNMENT', label: 'GOVERNMENT — Instansi Pemerintah / UPTD' }
]

export const ORGANIZATION_MEMBER_ROLE_OPTIONS: OrganizationMemberRoleOption[] = [
  { value: 'SURVEYOR', label: 'SURVEYOR' },
  { value: 'AREA_OWNER', label: 'AREA_OWNER' },
  { value: 'SUPERADMIN', label: 'SUPERADMIN' }
]

export const EMPTY_ORGANIZATION_FORM: OrganizationFormValues = {
  name: '',
  type: 'COMMUNITY',
  email: '',
  phone: '',
  website: ''
}

export const EMPTY_ORGANIZATION_MEMBER_FORM: OrganizationMemberFormValues = {
  userId: '',
  roleCode: 'SURVEYOR'
}

export const ORGANIZATION_CSV_COLUMNS: CsvColumn<OrganizationDto>[] = [
  { header: 'ID', value: organization => organization.id },
  { header: 'Nama Organisasi', value: organization => organization.name },
  { header: 'Tipe Entitas', value: organization => organization.type },
  { header: 'Email', value: organization => organization.contact?.email || '-' },
  { header: 'Telepon', value: organization => organization.contact?.phone || '-' },
  { header: 'Website', value: organization => organization.contact?.website || '-' },
  { header: 'Status Verifikasi', value: organization => organization.verifyStatus || 'PENDING' }
]

export function toOrganizationFormValues(organization: OrganizationDto): OrganizationFormValues {
  return {
    name: organization.name,
    type: organization.type,
    email: organization.contact?.email ?? '',
    phone: organization.contact?.phone ?? '',
    website: organization.contact?.website ?? ''
  }
}

export function toOrganizationInput(values: OrganizationFormValues): OrganizationInput {
  const email = values.email.trim()
  const phone = values.phone.trim()
  const website = values.website.trim()

  return {
    name: values.name.trim(),
    type: values.type,
    contact: {
      ...(email ? { email } : {}),
      ...(phone ? { phone } : {}),
      ...(website ? { website } : {})
    }
  }
}

export function toOrganizationMemberRow(member: OrganizationMemberDto, index: number): OrganizationMemberRow {
  return {
    key: member.id || member.user?.id || `member-${index}`,
    name: member.user?.name || member.name || '-',
    email: member.user?.email || member.email || '-',
    role: member.role?.code || member.roleCode || '-',
    status: member.status || '-'
  }
}
