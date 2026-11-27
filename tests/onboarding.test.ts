import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  buildOnboardingDocuments,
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

test('corporate adopter requires a company name', () => {
  const schema = basicInfoSchema('ADOPTER', 'CORPORATE')
  const result = schema.safeParse({
    fullName: 'Corporate PIC',
    phone: '+628123456789',
    provinceCode: '32',
    regencyCode: '3204',
    districtCode: '320405',
    companyName: ''
  })

  assert.equal(result.success, false)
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
