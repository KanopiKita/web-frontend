import assert from 'node:assert/strict'
import { test } from 'node:test'

import { assignFieldNames, fieldNameFromLabel, fromTemplateFieldForm } from '../src/features/formTemplates/lib'
import { formTemplateFormSchema } from '../src/features/formTemplates/schemas'
import { toIncidentRow } from '../src/features/incidents/lib'
import { filterTrees } from '../src/features/trees/lib'
import { toUserRow } from '../src/features/users/lib'
import { checkoutSchema, gatewaySchema } from '../src/features/payment-gateway/schemas'

test('user mapper keeps API data and avoids fabricated fallbacks', () => {
  const row = toUserRow({
    id: '12345678-abcd-4000-8000-000000000000',
    name: 'Area Manager',
    email: 'owner@example.com',
    platformVerification: 'VERIFIED',
    createdAt: '2026-01-01T00:00:00.000Z',
    memberships: [
      {
        status: 'active',
        role: { code: 'AREA_OWNER' },
        organization: { id: 'org-1', name: 'Yayasan Contoh' }
      }
    ]
  })

  assert.equal(row.code, 'USR-12345678')
  assert.equal(row.role, 'AREA_OWNER')
  assert.equal(row.organization, 'Yayasan Contoh')
  assert.notEqual(row.joinedAt, '-')

  const empty = toUserRow({
    id: 'abcdefgh-0000-4000-8000-000000000000',
    name: 'User Without Membership',
    email: 'user@example.com'
  })

  assert.equal(empty.role, '')
  assert.equal(empty.organization, '-')
  assert.equal(empty.verificationStatus, 'PENDING')
})

test('form template field keys are generated from labels and stay unique', () => {
  assert.equal(fieldNameFromLabel('Dimensi - Diameter (cm)'), 'dimensi_diameter_cm')
  assert.equal(fieldNameFromLabel('2 Tinggi Pohon'), 'field_2_tinggi_pohon')
  assert.equal(fieldNameFromLabel('   '), 'field')

  const fields = assignFieldNames([
    { name: 'diameter_cm', label: 'Diameter', type: 'number', required: true },
    { name: '', label: 'Diameter (cm)', type: 'number', required: false },
    { name: '', label: 'Diameter (cm)', type: 'number', required: false }
  ])

  assert.deepEqual(
    fields.map(field => field.name),
    ['diameter', 'diameter_cm', 'diameter_cm_2']
  )

  // Key harus ikut berubah saat label diganti.
  assert.equal(
    assignFieldNames([{ name: 'diameter_cm', label: 'ssassasas', type: 'number', required: true }])[0].name,
    'ssassasas'
  )
})

test('form template select options are stored as a list and must not be empty', () => {
  const mapped = fromTemplateFieldForm({
    name: 'kondisi',
    label: 'Kondisi',
    type: 'select',
    required: true,
    options: [' SEHAT ', 'MATI', '']
  })

  assert.deepEqual(mapped.options, ['SEHAT', 'MATI'])

  const base = {
    taskType: 'monitoring',
    version: 2,
    minPhotos: 1,
    maxPhotos: 4,
    status: 'PUBLISHED' as const
  }

  assert.equal(
    formTemplateFormSchema.safeParse({
      ...base,
      fields: [{ name: 'kondisi', label: 'Kondisi', type: 'select', required: true, options: [] }]
    }).success,
    false
  )
  assert.equal(
    formTemplateFormSchema.safeParse({
      ...base,
      fields: [{ name: 'kondisi', label: 'Kondisi', type: 'select', required: true, options: ['SEHAT', 'MATI'] }]
    }).success,
    true
  )
})

test('tree inventory filters by area, species, condition, and status', () => {
  const tree = (overrides: Record<string, unknown> = {}) =>
    ({
      id: 't1',
      treeCode: 'KNP-001',
      areaId: 'area-1',
      speciesId: 'sp-1',
      area: { id: 'area-1', name: 'Kawasan A' },
      species: { id: 'sp-1', localName: 'Bakau', scientificName: 'Rhizophora' },
      healthStatus: 'HEALTHY',
      verificationStatus: 'VERIFIED',
      adoptionStatus: 'ELIGIBLE',
      ...overrides
    }) as never

  const trees = [
    tree(),
    tree({
      id: 't2',
      treeCode: 'KNP-002',
      areaId: 'area-2',
      speciesId: 'sp-2',
      area: { id: 'area-2', name: 'Kawasan B' },
      species: { id: 'sp-2', localName: 'Api-api', scientificName: 'Avicennia' },
      healthStatus: 'CRITICAL',
      verificationStatus: 'PENDING',
      adoptionStatus: 'UNAVAILABLE'
    })
  ]

  const base = { search: '', areaId: 'ALL', speciesId: 'ALL', healthStatus: 'ALL', status: 'ALL' }

  assert.equal(filterTrees(trees, base).length, 2)
  assert.deepEqual(filterTrees(trees, { ...base, areaId: 'area-1' }).map(item => item.id), ['t1'])
  assert.deepEqual(filterTrees(trees, { ...base, speciesId: 'sp-2' }).map(item => item.id), ['t2'])
  assert.deepEqual(filterTrees(trees, { ...base, healthStatus: 'CRITICAL' }).map(item => item.id), ['t2'])
  assert.deepEqual(filterTrees(trees, { ...base, status: 'PENDING' }).map(item => item.id), ['t2'])
  assert.deepEqual(filterTrees(trees, { ...base, status: 'ELIGIBLE' }).map(item => item.id), ['t1'])
  assert.deepEqual(filterTrees(trees, { ...base, search: 'kawasan b' }).map(item => item.id), ['t2'])
})

test('incident mapper normalizes severity and triage labels', () => {
  const row = toIncidentRow({
    id: 'abcdefgh-0000-4000-8000-000000000000',
    treeId: 'tree-1',
    tree: { treeCode: 'KNP-MRG-001', area: { name: 'Muara Gembong' } },
    reporter: { name: 'Surveyor' },
    source: 'mobile',
    description: 'Batang patah',
    severity: 'high',
    status: 'INSPECTION_ASSIGNED',
    createdAt: '2026-01-01T00:00:00.000Z'
  })

  assert.equal(row.ticketCode, 'INC-ABCDEFGH')
  assert.equal(row.severity, 'high')
  assert.equal(row.severityLabel, 'High')
  assert.equal(row.triageLabel, 'Inspeksi Ditugaskan')
  assert.equal(row.reportedBy, 'Surveyor (mobile)')
})

test('Duitku configuration requires HTTPS callback with the exact backend path', () => {
  const valid = { enabled: false, environment: 'sandbox', merchantCode: 'D123', apiKey: '', callbackUrl: 'https://api.example.id/v1/webhooks/payments/duitku', returnUrl: 'https://example.id/adoptions' }

  assert.equal(gatewaySchema.safeParse(valid).success, true)
  for (const callbackUrl of ['invalid', 'https://', 'http://api.example.id/v1/webhooks/payments/duitku', 'https://api.example.id/wrong-path']) {
    assert.equal(gatewaySchema.safeParse({ ...valid, callbackUrl }).success, false)
  }
  assert.equal(gatewaySchema.safeParse({ ...valid, environment: 'unknown' }).success, false)
})

test('Duitku checkout rejects missing or malformed payment method codes', () => {
  assert.equal(checkoutSchema.safeParse({ paymentMethod: 'VA' }).success, true)
  assert.equal(checkoutSchema.safeParse({ paymentMethod: '' }).success, false)
  assert.equal(checkoutSchema.safeParse({ paymentMethod: 'invalid' }).success, false)
})
