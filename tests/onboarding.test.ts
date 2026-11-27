import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  buildOnboardingDocuments,
  getAdminApplicationTypeLabel,
  getDocumentStatusColor,
  getDocumentStatusLabel,
  getOnboardingStatusLabel,
  getOnboardingSummary,
  requiredDocumentKinds,
  requiresDocuments,
  requiresReview,
  toFormValues,
  toOnboardingData
} from '../src/features/onboarding/lib'
import { basicInfoSchema, validateDocuments } from '../src/features/onboarding/schemas'

test('onboarding document requirements follow the selected role', () => {
  assert.deepEqual(requiredDocumentKinds('ADOPTER', 'INDIVIDUAL'), [])
  assert.deepEqual(requiredDocumentKinds('ADOPTER', 'CORPORATE'), ['COMPANY_LEGAL', 'PIC_ID'])
  assert.deepEqual(requiredDocumentKinds('AREA_OWNER', 'INDIVIDUAL'), [
    'ORGANIZATION_LEGAL',
    'AREA_LEGAL',
    'PIC_ID'
  ])
  assert.equal(requiresDocuments('SURVEYOR', 'INDIVIDUAL'), true)
})

test('onboarding document validation rejects missing and invalid links', () => {
  const requirements = [
    { kind: 'PIC_ID', label: 'KTP' },
    { kind: 'AREA_LEGAL', label: 'Legal Kawasan' }
  ]

  const errors = validateDocuments(requirements, {
    PIC_ID: 'not-a-url',
    AREA_LEGAL: 'https://example.test/legal.pdf'
  })

  assert.ok(errors.PIC_ID)
  assert.equal(errors.AREA_LEGAL, undefined)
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

test('onboarding document builder omits empty draft URLs', () => {
  const requirements = [
    { kind: 'PIC_ID', label: 'KTP', description: '' },
    { kind: 'ASSIGNMENT_LETTER', label: 'Surat Tugas', description: '' }
  ]

  const documents = buildOnboardingDocuments('SURVEYOR', 'INDIVIDUAL', {
    PIC_ID: 'https://example.test/ktp.pdf',
    ASSIGNMENT_LETTER: '   '
  }, requirements)

  assert.deepEqual(documents, [
    { kind: 'PIC_ID', name: 'KTP', url: 'https://example.test/ktp.pdf' }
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
