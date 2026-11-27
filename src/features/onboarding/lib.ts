import type { DocumentRequirement, OnboardingDocument, OnboardingRole, RoleOption } from './types'

export const ROLE_OPTIONS: RoleOption[] = [
  {
    value: 'ADOPTER',
    title: 'Adopter',
    description: 'Adopsi pohon, pantau dampak, dan dapatkan sertifikat.',
    icon: 'ri-hand-heart-line'
  },
  {
    value: 'AREA_OWNER',
    title: 'Pengelola Kawasan',
    description: 'Ajukan organisasi dan kawasan konservasi untuk dikelola.',
    icon: 'ri-plant-line'
  },
  {
    value: 'SURVEYOR',
    title: 'Surveyor',
    description: 'Ajukan diri sebagai surveyor lapangan untuk organisasi pengelola.',
    icon: 'ri-compass-3-line'
  }
]

export const DOCUMENT_REQUIREMENTS = {
  COMPANY_LEGAL: {
    kind: 'COMPANY_LEGAL',
    label: 'Dokumen Legal Perusahaan',
    description: 'Akta, SK, atau dokumen legal perusahaan.'
  },
  ORGANIZATION_LEGAL: {
    kind: 'ORGANIZATION_LEGAL',
    label: 'Dokumen Legal Organisasi',
    description: 'Akta, SK, atau surat keterangan organisasi.'
  },
  AREA_LEGAL: {
    kind: 'AREA_LEGAL',
    label: 'Dokumen Legal Kawasan',
    description: 'Dokumen yang menjelaskan status legal kawasan.'
  },
  PIC_ID: {
    kind: 'PIC_ID',
    label: 'Identitas PIC',
    description: 'KTP atau identitas resmi penanggung jawab.'
  },
  ASSIGNMENT_LETTER: {
    kind: 'ASSIGNMENT_LETTER',
    label: 'Surat Tugas / Portofolio',
    description: 'Surat tugas, sertifikat, atau portofolio survei.'
  }
} as const

const REQUIRED_DOCUMENTS: Record<string, string[]> = {
  'ADOPTER:INDIVIDUAL': [],
  'ADOPTER:CORPORATE': ['COMPANY_LEGAL', 'PIC_ID'],
  'AREA_OWNER:INDIVIDUAL': ['ORGANIZATION_LEGAL', 'AREA_LEGAL', 'PIC_ID'],
  'AREA_OWNER:CORPORATE': ['ORGANIZATION_LEGAL', 'AREA_LEGAL', 'PIC_ID'],
  'SURVEYOR:INDIVIDUAL': ['PIC_ID', 'ASSIGNMENT_LETTER'],
  'SURVEYOR:CORPORATE': ['PIC_ID', 'ASSIGNMENT_LETTER']
}

export const ROLE_LABELS: Record<OnboardingRole, string> = {
  ADOPTER: 'Adopter',
  AREA_OWNER: 'Pengelola Kawasan',
  SURVEYOR: 'Surveyor'
}

export function requiredDocumentKinds(
  role: OnboardingRole | '',
  accountType: string
): string[] {
  if (!role) return []

  return REQUIRED_DOCUMENTS[`${role}:${accountType}`] || []
}

export function requiresDocuments(role: OnboardingRole | '', accountType: string): boolean {
  return requiredDocumentKinds(role, accountType).length > 0
}

export function requiresReview(role: OnboardingRole | '', accountType: string): boolean {
  return !(role === 'ADOPTER' && accountType === 'INDIVIDUAL')
}

export function getDocumentRequirements(
  role: OnboardingRole | '',
  accountType: string
) {
  return requiredDocumentKinds(role, accountType).map(kind => DOCUMENT_REQUIREMENTS[kind as keyof typeof DOCUMENT_REQUIREMENTS])
}

export function toFormValues(application?: {
  requested_role: string | null
  account_type: string | null
  data: Record<string, unknown>
}) {
  const data = application?.data || {}

  return {
    role: (application?.requested_role || '') as OnboardingRole | '',
    accountType: (application?.account_type || 'INDIVIDUAL') as 'INDIVIDUAL' | 'CORPORATE',
    fullName: String(data.full_name || ''),
    phone: String(data.phone || ''),
    provinceCode: String(data.province_code || ''),
    provinceName: String(data.province_name || ''),
    regencyCode: String(data.regency_code || ''),
    regencyName: String(data.regency_name || ''),
    districtCode: String(data.district_code || ''),
    districtName: String(data.district_name || ''),
    companyName: String(data.company_name || ''),
    organizationName: String(data.organization_name || ''),
    organizationType: String(data.organization_type || 'COMMUNITY'),
    areaName: String(data.area_name || ''),
    areaLocation: String(data.area_location || ''),
    experience: String(data.experience || '')
  }
}

export function toOnboardingData(values: {
  fullName: string
  phone: string
  provinceCode: string
  provinceName: string
  regencyCode: string
  regencyName: string
  districtCode: string
  districtName: string
  companyName: string
  organizationName: string
  organizationType: string
  areaName: string
  areaLocation: string
  experience: string
}) {
  return {
    full_name: values.fullName.trim(),
    phone: values.phone.trim(),
    province_code: values.provinceCode,
    province_name: values.provinceName,
    regency_code: values.regencyCode,
    regency_name: values.regencyName,
    district_code: values.districtCode,
    district_name: values.districtName,
    company_name: values.companyName.trim(),
    organization_name: values.organizationName.trim(),
    organization_type: values.organizationType,
    area_name: values.areaName.trim(),
    area_location: values.areaLocation.trim(),
    experience: values.experience.trim()
  }
}

export function buildOnboardingDocuments(
  role: OnboardingRole | '',
  accountType: string,
  documentValues: Record<string, string>,
  requirements: DocumentRequirement[]
): OnboardingDocument[] {
  return requiredDocumentKinds(role, accountType)
    .map(kind => ({
      kind,
      name: requirements.find(requirement => requirement.kind === kind)?.label || kind,
      url: (documentValues[kind] || '').trim()
    }))
    .filter(document => document.url.length > 0)
}
