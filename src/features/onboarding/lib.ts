import type {
  AdopterAccountType,
  AdopterKind,
  AreaCategory,
  DocumentRequirement,
  OnboardingApplication,
  OnboardingDocumentInput,
  OnboardingDocumentStatus,
  OnboardingRole,
  OnboardingStatus,
  RoleOption,
  SurveyorActivityType
} from './types'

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

export const ADOPTER_KIND_OPTIONS: { value: AdopterKind; label: string; description: string }[] = [
  {
    value: 'INDIVIDUAL',
    label: 'Individu',
    description: 'Adopsi pohon sebagai perorangan.'
  },
  {
    value: 'CORPORATE',
    label: 'Corporate / Perusahaan',
    description: 'Adopsi pohon atas nama perusahaan atau lembaga.'
  },
  {
    value: 'SPONSOR',
    label: 'Sponsor',
    description: 'Dukungan sponsor area dengan skema kerja sama.'
  }
]

export interface AreaTypeOption {
  code: string
  label: string
}

export interface AreaSubcategoryOption {
  code: string
  label: string
  types: AreaTypeOption[]
}

export const AREA_TAXONOMY: Record<AreaCategory, AreaSubcategoryOption[]> = {
  KAWASAN_HUTAN: [
    {
      code: 'KAWASAN_KONSERVASI',
      label: 'Kawasan Konservasi',
      types: [
        { code: 'TAMAN_NASIONAL', label: 'Taman Nasional' },
        { code: 'TAMAN_WISATA_ALAM', label: 'Taman Wisata Alam' },
        { code: 'TAMAN_HUTAN_RAYA', label: 'Taman Hutan Raya' },
        { code: 'CAGAR_ALAM', label: 'Cagar Alam' },
        { code: 'SUAKA_MARGASATWA', label: 'Suaka Margasatwa' },
        { code: 'TAMAN_BURU', label: 'Taman Buru' },
        { code: 'KAWASAN_PRESERVASI', label: 'Kawasan Preservasi' }
      ]
    },
    {
      code: 'PERIZINAN_BERUSAHA_PEMANFAATAN_HUTAN',
      label: 'Perizinan Berusaha Pemanfaatan Hutan / Perhutani / Inhutani',
      types: [
        {
          code: 'PERIZINAN_BERUSAHA_PEMANFAATAN_HUTAN',
          label: 'Perizinan Berusaha Pemanfaatan Hutan'
        }
      ]
    },
    {
      code: 'PERHUTANAN_SOSIAL',
      label: 'Perhutanan Sosial',
      types: [
        { code: 'HUTAN_KEMASYARAKATAN', label: 'Hutan Kemasyarakatan' },
        { code: 'HUTAN_TANAMAN_RAKYAT', label: 'Hutan Tanaman Rakyat' },
        { code: 'HUTAN_ADAT', label: 'Hutan Adat' },
        { code: 'HUTAN_DESA', label: 'Hutan Desa' }
      ]
    },
    {
      code: 'KAWASAN_HUTAN_DENGAN_TUJUAN_KHUSUS',
      label: 'Kawasan Hutan dengan Tujuan Khusus',
      types: [
        { code: 'PENDIDIKAN_DAN_PELATIHAN', label: 'Pendidikan dan Pelatihan' },
        { code: 'PENELITIAN_DAN_PENGEMBANGAN', label: 'Penelitian dan Pengembangan' },
        { code: 'RELIGI_DAN_BUDAYA', label: 'Religi dan Budaya' }
      ]
    }
  ],
  NON_KAWASAN_HUTAN: [
    {
      code: 'HAK_GUNA_USAHA',
      label: 'Hak Guna Usaha',
      types: [{ code: 'HAK_GUNA_USAHA', label: 'Hak Guna Usaha' }]
    },
    {
      code: 'HUTAN_KOTA',
      label: 'Hutan Kota',
      types: [{ code: 'HUTAN_KOTA', label: 'Hutan Kota' }]
    },
    {
      code: 'LAINNYA',
      label: 'Lainnya',
      types: [{ code: 'LAINNYA', label: 'Hutan Kampus dan lain-lain' }]
    }
  ]
}

export const AREA_CATEGORY_OPTIONS: { value: AreaCategory; label: string }[] = [
  { value: 'KAWASAN_HUTAN', label: 'Kawasan Hutan' },
  { value: 'NON_KAWASAN_HUTAN', label: 'Non Kawasan Hutan' }
]

export const SURVEYOR_ACTIVITY_OPTIONS: {
  value: SurveyorActivityType
  label: string
  description: string
}[] = [
  {
    value: 'MITIGATION_ACTION',
    label: 'Surveyor Aksi Mitigasi',
    description: 'Penanaman, pemeliharaan, dan pemantauan aksi mitigasi.'
  },
  {
    value: 'TREE_MONITORING',
    label: 'Surveyor Monitoring Pohon',
    description: 'Pengukuran pertumbuhan, kesehatan, dan stok karbon.'
  }
]

export function getAreaSubcategories(category: AreaCategory | ''): AreaSubcategoryOption[] {
  return category && category in AREA_TAXONOMY ? AREA_TAXONOMY[category] : []
}

export function getAreaTypes(
  category: AreaCategory | '',
  subcategory: string
): AreaTypeOption[] {
  return getAreaSubcategories(category).find(item => item.code === subcategory)?.types || []
}

export function isValidAreaTypePath(
  category: AreaCategory | '',
  subcategory: string,
  areaType: string
): boolean {
  return getAreaTypes(category, subcategory).some(item => item.code === areaType)
}

export function areaTypeLabel(
  category: AreaCategory | '',
  subcategory: string,
  areaType: string
): string {
  return getAreaTypes(category, subcategory).find(item => item.code === areaType)?.label || areaType
}

export function getAccountType(kind: AdopterKind): AdopterAccountType {
  return kind === 'INDIVIDUAL' ? 'INDIVIDUAL' : 'CORPORATE'
}

export const DOCUMENT_STATUS_LABELS: Record<OnboardingDocumentStatus, string> = {
  PENDING: 'Menunggu review',
  VERIFIED: 'Terverifikasi',
  REJECTED: 'Ditolak'
}

export const ONBOARDING_STATUS_LABELS: Record<OnboardingStatus, string> = {
  NOT_STARTED: 'Belum dimulai',
  DRAFT: 'Draft',
  PENDING: 'Menunggu review',
  NEEDS_REVISION: 'Perlu revisi',
  APPROVED: 'Disetujui',
  REJECTED: 'Ditolak'
}

export const ONBOARDING_STATUS_TONES: Record<
  OnboardingStatus,
  'success' | 'warning' | 'error' | 'info' | 'neutral'
> = {
  NOT_STARTED: 'neutral',
  DRAFT: 'neutral',
  PENDING: 'warning',
  NEEDS_REVISION: 'info',
  APPROVED: 'success',
  REJECTED: 'error'
}

export function getOnboardingStatusLabel(status?: string): string {
  return ONBOARDING_STATUS_LABELS[(status as OnboardingStatus) || 'NOT_STARTED'] || 'Belum dimulai'
}

export function getOnboardingStatusTone(
  status?: string
): 'success' | 'warning' | 'error' | 'info' | 'neutral' {
  return ONBOARDING_STATUS_TONES[(status as OnboardingStatus) || 'NOT_STARTED'] || 'neutral'
}

export const DOCUMENT_STATUS_CHIP_COLORS: Record<
  OnboardingDocumentStatus,
  'default' | 'success' | 'error' | 'warning'
> = {
  PENDING: 'warning',
  VERIFIED: 'success',
  REJECTED: 'error'
}

export interface OnboardingSummaryItem {
  label: string
  value: string
}

export function getOnboardingSummary(
  application: Pick<OnboardingApplication, 'requested_role' | 'account_type' | 'data'>
): OnboardingSummaryItem[] {
  const data = application.data || {}
  const role = application.requested_role as OnboardingRole | null
  const text = (key: string) => String(data[key] || '').trim()

  const region = [text('district_name'), text('regency_name'), text('province_name')]
    .filter(Boolean)
    .join(', ')

  const items: OnboardingSummaryItem[] = [
    { label: 'Peran', value: role ? ROLE_LABELS[role] || role : '' },
    { label: 'Nama', value: text('full_name') },
    { label: 'Nomor HP', value: text('phone') },
    { label: 'Wilayah', value: region }
  ]

  if (role === 'ADOPTER') {
    const adopterKind = String(data.adopter_kind || application.account_type || 'INDIVIDUAL')
      .toUpperCase() as AdopterKind

    const adopterLabel =
      ADOPTER_KIND_OPTIONS.find(option => option.value === adopterKind)?.label || 'Individu'

    items.push(
      { label: 'Jenis Adopter', value: adopterLabel },
      { label: 'Nama Perusahaan/Lembaga', value: text('company_name') },
      { label: 'Alasan Ketertarikan', value: text('interest_reason') },
      { label: 'Skema Kerja Sama', value: text('cooperation_scheme') }
    )
  }

  if (role === 'AREA_OWNER' || role === 'SURVEYOR') {
    items.push({ label: 'Nama Organisasi', value: text('organization_name') })
  }

  if (role === 'AREA_OWNER') {
    const category = text('area_category') as AreaCategory

    const categoryLabel =
      AREA_CATEGORY_OPTIONS.find(option => option.value === category)?.label || category

    const subcategoryLabel =
      getAreaSubcategories(category).find(item => item.code === text('area_subcategory'))?.label ||
      text('area_subcategory')

    items.push(
      { label: 'Nama Kawasan', value: text('area_name') },
      { label: 'Kategori Area', value: categoryLabel },
      { label: 'Sub-kategori Area', value: subcategoryLabel },
      {
        label: 'Jenis Area',
        value: areaTypeLabel(category, text('area_subcategory'), text('area_type'))
      }
    )
  }

  if (role === 'SURVEYOR') {
    const activity = text('surveyor_activity_type') as SurveyorActivityType

    const activityLabel =
      SURVEYOR_ACTIVITY_OPTIONS.find(option => option.value === activity)?.label || activity

    items.push(
      { label: 'Jenis Aktivitas', value: activityLabel },
      { label: 'Pengalaman', value: text('experience') }
    )
  }

  return items.filter(item => item.value)
}

export function getDocumentStatusLabel(status?: string): string {
  return DOCUMENT_STATUS_LABELS[(status as OnboardingDocumentStatus) || 'PENDING'] || 'Menunggu review'
}

export function getDocumentStatusColor(
  status?: string
): 'default' | 'success' | 'error' | 'warning' {
  return DOCUMENT_STATUS_CHIP_COLORS[(status as OnboardingDocumentStatus) || 'PENDING'] || 'warning'
}

export function getAdminApplicationTypeLabel(
  application: Pick<OnboardingApplication, 'requested_role' | 'account_type' | 'data'>
): string {
  const data = application.data || {}
  const role = application.requested_role as OnboardingRole | null

  if (role === 'ADOPTER') {
    const kind = String(data.adopter_kind || application.account_type || 'INDIVIDUAL').toUpperCase()

    return ADOPTER_KIND_OPTIONS.find(option => option.value === kind)?.label || 'Individu'
  }

  if (role === 'AREA_OWNER') {
    const category = String(data.area_category || '') as AreaCategory

    return (
      areaTypeLabel(
        category,
        String(data.area_subcategory || ''),
        String(data.area_type || '')
      ) ||
      AREA_CATEGORY_OPTIONS.find(option => option.value === category)?.label ||
      'Pengelola Kawasan'
    )
  }

  if (role === 'SURVEYOR') {
    const activity = String(data.surveyor_activity_type || '') as SurveyorActivityType

    return (
      SURVEYOR_ACTIVITY_OPTIONS.find(option => option.value === activity)?.label ||
      'Surveyor'
    )
  }

  return '-'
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

  const accountType =
    application?.account_type === 'CORPORATE' ? 'CORPORATE' : 'INDIVIDUAL'

  const rawAdopterKind = String(data.adopter_kind || accountType).toUpperCase()

  const adopterKind: AdopterKind =
    rawAdopterKind === 'SPONSOR' || rawAdopterKind === 'CORPORATE' || rawAdopterKind === 'INDIVIDUAL'
      ? (rawAdopterKind as AdopterKind)
      : accountType

  return {
    role: (application?.requested_role || '') as OnboardingRole | '',
    adopterKind,
    fullName: String(data.full_name || ''),
    phone: String(data.phone || ''),
    provinceCode: String(data.province_code || ''),
    provinceName: String(data.province_name || ''),
    regencyCode: String(data.regency_code || ''),
    regencyName: String(data.regency_name || ''),
    districtCode: String(data.district_code || ''),
    districtName: String(data.district_name || ''),
    companyName: String(data.company_name || ''),
    interestReason: String(data.interest_reason || ''),
    cooperationScheme: String(data.cooperation_scheme || ''),
    organizationName: String(data.organization_name || ''),
    organizationType: String(data.organization_type || 'COMMUNITY'),
    areaName: String(data.area_name || ''),
    areaLocation: String(data.area_location || ''),
    areaCategory: (String(data.area_category || '') as AreaCategory | ''),
    areaSubcategory: String(data.area_subcategory || ''),
    areaType: String(data.area_type || ''),
    surveyorActivityType: (String(data.surveyor_activity_type || '') as SurveyorActivityType | ''),
    experience: String(data.experience || '')
  }
}

export function toOnboardingData(values: {
  adopterKind: AdopterKind
  fullName: string
  phone: string
  provinceCode: string
  provinceName: string
  regencyCode: string
  regencyName: string
  districtCode: string
  districtName: string
  companyName: string
  interestReason: string
  cooperationScheme: string
  organizationName: string
  organizationType: string
  areaName: string
  areaLocation: string
  areaCategory: AreaCategory | ''
  areaSubcategory: string
  areaType: string
  surveyorActivityType: SurveyorActivityType | ''
  experience: string
}) {
  return {
    adopter_kind: values.adopterKind,
    full_name: values.fullName.trim(),
    phone: values.phone.trim(),
    province_code: values.provinceCode,
    province_name: values.provinceName,
    regency_code: values.regencyCode,
    regency_name: values.regencyName,
    district_code: values.districtCode,
    district_name: values.districtName,
    company_name: values.companyName.trim(),
    interest_reason: values.interestReason.trim(),
    cooperation_scheme: values.cooperationScheme.trim(),
    organization_name: values.organizationName.trim(),
    organization_type: values.organizationType,
    area_name: values.areaName.trim(),
    area_location: values.areaLocation.trim(),
    area_category: values.areaCategory,
    area_subcategory: values.areaSubcategory,
    area_type: values.areaType,
    surveyor_activity_type: values.surveyorActivityType,
    experience: values.experience.trim()
  }
}

export function buildOnboardingDocuments(
  role: OnboardingRole | '',
  accountType: string,
  documentValues: Record<string, string>,
  requirements: DocumentRequirement[],
  uploads: Record<
    string,
    {
      name: string
      object_key: string
      mime: 'application/pdf' | 'image/jpeg' | 'image/png'
      size: number
    }
  > = {}
): OnboardingDocumentInput[] {
  return requiredDocumentKinds(role, accountType)
    .map(kind => {
      const uploaded = uploads[kind]

      if (uploaded?.object_key) {
        return {
          kind,
          name: uploaded.name,
          object_key: uploaded.object_key,
          mime: uploaded.mime,
          size: uploaded.size
        }
      }

      return {
        kind,
        name: requirements.find(requirement => requirement.kind === kind)?.label || kind,
        url: (documentValues[kind] || '').trim()
      }
    })
    .filter(document => Boolean(document.object_key || (document.url && document.url.length > 0)))
}
