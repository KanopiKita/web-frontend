import assert from 'node:assert/strict'
import { test } from 'node:test'

import { toIncidentRow } from '../src/features/incidents/lib'
import { toUserRow } from '../src/features/users/lib'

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
