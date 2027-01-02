import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  buildOnboardingDocuments,
  countAdminApplications,
  filterAdminApplications,
  getAdminApplicationTypeLabel,
  getDocumentStatusColor,
  getDocumentStatusLabel,
  getOnboardingStatusLabel,
  getOnboardingSummary,
  requiresDocuments,
  requiresReview,
  toFormValues,
  toOnboardingData
} from '../src/features/onboarding/lib'
import {
  documentTypeAccept,
  documentTypeLabels,
  isDocumentMimeAllowed
} from '../src/libs/documents'
import { filterRequirements } from '../src/features/documentRequirements/lib'
import { basicInfoSchema, validateDocuments } from '../src/features/onboarding/schemas'

test('onboarding document requirements are dynamic and optional documents can be skipped', () => {
  assert.equal(requiresDocuments([]), false)
  assert.equal(
    requiresDocuments([
      {
        id: 'req-1',
        kind: 'SURAT_KEPEMILIKAN',
        label: 'Surat Kepemilikan',
        description: '',
        allowed_types: ['PDF', 'DOCX'],
        max_size_mb: 10,
        is_required: true
      }
    ]),
    true
  )

  const errors = validateDocuments(
    [
      { kind: 'PIC_ID', label: 'KTP', is_required: true },
      { kind: 'AREA_LEGAL', label: 'Legal Kawasan', is_required: false }
    ],
    {
      PIC_ID: 'not-a-url'
    }
  )

  assert.ok(errors.PIC_ID)
  assert.equal(errors.AREA_LEGAL, undefined)
})

test('document type helpers build accept attributes and validate mime', () => {
  assert.equal(documentTypeLabels(['PDF', 'DOCX']), 'PDF, DOCX')
  assert.equal(
    documentTypeAccept(['PDF', 'PNG']),
    '.pdf,application/pdf,.png,image/png'
  )
  assert.equal(isDocumentMimeAllowed('application/pdf', ['PDF', 'DOCX']), true)
  assert.equal(isDocumentMimeAllowed('image/png', ['PDF', 'DOCX']), false)
})

test('admin requirement filter matches role, account type, and active status', () => {
  const base = {
    id: 'req-1',
    role_code: 'AREA_OWNER' as const,
    account_type: 'CORPORATE' as const,
    kind: 'SURAT_KEPEMILIKAN',
    name: 'Surat Kepemilikan',
    description: '',
    allowed_types: ['PDF' as const],
    max_size_mb: 5,
    is_required: true,
    is_active: true,
    sort_order: 0
  }

  assert.equal(
    filterRequirements([base], { role: 'AREA_OWNER', accountType: 'CORPORATE', status: 'ACTIVE' })
      .length,
    1
  )
  assert.equal(
    filterRequirements([base], { role: 'ADOPTER', accountType: 'ANY', status: 'ALL' }).length,
    0
  )
  assert.equal(
    filterRequirements([{ ...base, is_active: false }], {
      role: 'ANY',
      accountType: 'ANY',
      status: 'INACTIVE'
    }).length,
    1
  )
})

test('corporate adopter requires company, interest, and cooperation fields', () => {
  const schema = basicInfoSchema('ADOPTER', 'CORPORATE')

  const missing = schema.safeParse({
    adopterKind: 'CORPORATE',
    fullName: 'Corporate PIC',
    phone: '+628123456789',
    provinceCode: '32',
    regencyCode: '3204',
    districtCode: '320405',
    companyName: 'PT Kanopi'
  })

  assert.equal(missing.success, false)

  const complete = schema.safeParse({
    adopterKind: 'CORPORATE',
    fullName: 'Corporate PIC',
    phone: '+628123456789',
    provinceCode: '32',
    regencyCode: '3204',
    districtCode: '320405',
    companyName: 'PT Kanopi',
    interestReason: 'Mendukung restorasi mangrove',
    cooperationScheme: 'Adopsi 100 pohon per tahun'
  })

  assert.equal(complete.success, true)
})

test('sponsor is a corporate adopter subtype', () => {
  const form = toFormValues({
    requested_role: 'ADOPTER',
    account_type: 'CORPORATE',
    data: {
      adopter_kind: 'SPONSOR',
      full_name: 'Sponsor PIC',
      phone: '+628111111111',
      company_name: 'PT Sponsor',
      interest_reason: 'CSR',
      cooperation_scheme: 'Sponsor area'
    }
  })

  assert.equal(form.adopterKind, 'SPONSOR')
  assert.equal(toOnboardingData(form).adopter_kind, 'SPONSOR')
})

test('area owner must submit a valid area taxonomy path', () => {
  const schema = basicInfoSchema('AREA_OWNER', 'INDIVIDUAL')

  const base = {
    adopterKind: 'INDIVIDUAL',
    fullName: 'Owner',
    phone: '+628111111111',
    provinceCode: '32',
    regencyCode: '3204',
    districtCode: '320405',
    organizationName: 'Org',
    organizationType: 'COMMUNITY',
    areaName: 'Area',
    areaLocation: 'Lokasi'
  }

  const invalid = schema.safeParse({
    ...base,
    areaCategory: 'KAWASAN_HUTAN',
    areaSubcategory: 'KAWASAN_KONSERVASI',
    areaType: 'HUTAN_KOTA'
  })

  assert.equal(invalid.success, false)

  const valid = schema.safeParse({
    ...base,
    areaCategory: 'KAWASAN_HUTAN',
    areaSubcategory: 'KAWASAN_KONSERVASI',
    areaType: 'TAMAN_NASIONAL'
  })

  assert.equal(valid.success, true)
})

test('surveyor requires an activity type', () => {
  const schema = basicInfoSchema('SURVEYOR', 'INDIVIDUAL')

  const base = {
    adopterKind: 'INDIVIDUAL',
    fullName: 'Surveyor',
    phone: '+628111111111',
    provinceCode: '32',
    regencyCode: '3204',
    districtCode: '320405',
    organizationName: 'Org',
    experience: '5 tahun'
  }

  assert.equal(schema.safeParse(base).success, false)
  assert.equal(
    schema.safeParse({ ...base, surveyorActivityType: 'TREE_MONITORING' }).success,
    true
  )
})

test('onboarding document builder omits empty draft URLs and stores requirement labels', () => {
  const requirements = [
    {
      id: 'req-1',
      kind: 'PIC_ID',
      label: 'KTP',
      description: '',
      allowed_types: ['PDF' as const],
      max_size_mb: 5,
      is_required: true
    },
    {
      id: 'req-2',
      kind: 'ASSIGNMENT_LETTER',
      label: 'Surat Tugas',
      description: '',
      allowed_types: ['PDF' as const],
      max_size_mb: 5,
      is_required: true
    }
  ]

  const documents = buildOnboardingDocuments(
    requirements,
    {
      PIC_ID: 'https://example.test/ktp.pdf',
      ASSIGNMENT_LETTER: '   '
    }
  )

  assert.deepEqual(documents, [
    {
      kind: 'PIC_ID',
      name: 'KTP',
      requirement_label: 'KTP',
      url: 'https://example.test/ktp.pdf'
    }
  ])
})

test('only roles that need review show the verification step', () => {
  assert.equal(requiresReview('ADOPTER', 'INDIVIDUAL'), false)
  assert.equal(requiresReview('ADOPTER', 'CORPORATE'), true)
  assert.equal(requiresReview('AREA_OWNER', 'INDIVIDUAL'), true)
  assert.equal(requiresReview('SURVEYOR', 'INDIVIDUAL'), true)
})

test('onboarding form mapper keeps known fields and ignores missing data', () => {
  const form = toFormValues({
    requested_role: 'AREA_OWNER',
    account_type: 'INDIVIDUAL',
    data: {
      full_name: 'Owner',
      phone: '+628111111111',
      organization_name: 'Org',
      area_name: 'Area'
    }
  })

  assert.equal(form.role, 'AREA_OWNER')
  assert.equal(form.fullName, 'Owner')
  assert.equal(form.companyName, '')

  const payload = toOnboardingData(form)

  assert.equal(payload.full_name, 'Owner')
  assert.equal(payload.organization_name, 'Org')
})

test('submitted summary describes the selected role and area', () => {
  const summary = getOnboardingSummary({
    requested_role: 'AREA_OWNER',
    account_type: 'INDIVIDUAL',
    data: {
      full_name: 'Owner',
      phone: '+628111111111',
      province_name: 'Jawa Barat',
      regency_name: 'Kabupaten Bandung',
      district_name: 'Cileunyi',
      organization_name: 'Yayasan Test',
      area_name: 'Kawasan Test',
      area_category: 'KAWASAN_HUTAN',
      area_subcategory: 'KAWASAN_KONSERVASI',
      area_type: 'TAMAN_NASIONAL'
    }
  })

  const values = Object.fromEntries(summary.map(item => [item.label, item.value]))

  assert.equal(values['Peran'], 'Pengelola Kawasan')
  assert.equal(values['Nama Kawasan'], 'Kawasan Test')
  assert.equal(values['Jenis Area'], 'Taman Nasional')
  assert.equal(values['Wilayah'], 'Cileunyi, Kabupaten Bandung, Jawa Barat')
})

test('admin verification excludes adopter applications and summarizes by role', () => {
  const app = (id: string, role: string, status: string) =>
    ({
      id,
      status,
      requested_role: role,
      account_type: 'INDIVIDUAL',
      data: {},
      documents: [],
      review_notes: null,
      submitted_at: null,
      decided_at: null,
      created_at: '',
      updated_at: '',
      user: { id: `u-${id}`, name: id, email: `${id}@example.test` }
    }) as never

  const applications = [
    app('owner-pending', 'AREA_OWNER', 'PENDING'),
    app('owner-approved', 'AREA_OWNER', 'APPROVED'),
    app('surveyor-rejected', 'SURVEYOR', 'REJECTED'),
    app('adopter-pending', 'ADOPTER', 'PENDING')
  ]

  const all = filterAdminApplications(applications, 'ALL')
  assert.deepEqual(all.map(item => item.id), ['owner-pending', 'owner-approved', 'surveyor-rejected'])
  assert.equal(countAdminApplications(all).ALL, 3)
  assert.equal(countAdminApplications(all).PENDING, 1)

  const ownerOnly = filterAdminApplications(applications, 'AREA_OWNER')
  assert.deepEqual(ownerOnly.map(item => item.id), ['owner-pending', 'owner-approved'])
  assert.deepEqual(countAdminApplications(ownerOnly), {
    PENDING: 1,
    NEEDS_REVISION: 0,
    APPROVED: 1,
    REJECTED: 0,
    ALL: 2
  })
})

test('document review status labels and colors are stable', () => {
  assert.equal(getDocumentStatusLabel('PENDING'), 'Menunggu review')
  assert.equal(getDocumentStatusLabel('VERIFIED'), 'Terverifikasi')
  assert.equal(getDocumentStatusLabel('REJECTED'), 'Ditolak')
  assert.equal(getDocumentStatusColor('VERIFIED'), 'success')
  assert.equal(getDocumentStatusColor('REJECTED'), 'error')
  assert.equal(getDocumentStatusLabel(undefined), 'Menunggu review')
})

test('admin list labels distinguish sponsor and application status', () => {
  assert.equal(
    getAdminApplicationTypeLabel({
      requested_role: 'ADOPTER',
      account_type: 'CORPORATE',
      data: { adopter_kind: 'SPONSOR' }
    }),
    'Sponsor'
  )
  assert.equal(getOnboardingStatusLabel('PENDING'), 'Menunggu review')
  assert.equal(getOnboardingStatusLabel('NEEDS_REVISION'), 'Perlu revisi')
})
