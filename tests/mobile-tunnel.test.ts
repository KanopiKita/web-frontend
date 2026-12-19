import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  MOBILE_TUNNEL_MAX_AGE_MS,
  formatTunnelTimestamp,
  isTunnelActive,
  parseMobileTunnelPayload
} from '../src/features/mobile-tunnel/lib'

test('mobile tunnel payload parser accepts published expo links and rejects unsafe urls', () => {
  const parsed = parseMobileTunnelPayload({
    status: 'online',
    url: 'exp://u-123.anonymous.react-mobile.exp.direct:80',
    branch: 'main',
    commit: 'abcdef1234567890',
    workflowRunUrl: 'https://github.com/KanopiKita/react-mobile/actions/runs/1',
    updatedAt: '2026-12-19T06:00:00.000Z'
  })

  assert.ok(parsed)
  assert.equal(parsed.status, 'online')
  assert.equal(parsed.url, 'exp://u-123.anonymous.react-mobile.exp.direct:80')
  assert.equal(parsed.branch, 'main')

  const unsafe = parseMobileTunnelPayload({
    status: 'online',
    url: 'javascript:alert(1)',
    updatedAt: '2026-12-19T06:00:00.000Z'
  })

  assert.ok(unsafe)
  assert.equal(unsafe.url, null)
  assert.equal(isTunnelActive(unsafe), false)

  assert.equal(parseMobileTunnelPayload({ status: 'unknown' }), null)
  assert.equal(parseMobileTunnelPayload(null), null)
})

test('mobile tunnel active check requires online status and fresh timestamp', () => {
  const updatedAt = '2026-12-19T06:00:00.000Z'
  const baseTime = Date.parse(updatedAt)

  const info = {
    status: 'online' as const,
    url: 'exp://u-123.anonymous.react-mobile.exp.direct:80',
    branch: 'main',
    commit: null,
    workflowRunUrl: null,
    updatedAt
  }

  assert.equal(isTunnelActive(info, baseTime + MOBILE_TUNNEL_MAX_AGE_MS - 1), true)
  assert.equal(isTunnelActive(info, baseTime + MOBILE_TUNNEL_MAX_AGE_MS + 1), false)
  assert.equal(isTunnelActive({ ...info, status: 'offline' }, baseTime + 1000), false)
  assert.equal(isTunnelActive(null, baseTime), false)
})

test('mobile tunnel timestamp formatting handles invalid values', () => {
  assert.equal(formatTunnelTimestamp(null), '-')
  assert.equal(formatTunnelTimestamp('not-a-date'), '-')
  assert.notEqual(formatTunnelTimestamp('2026-12-19T06:00:00.000Z'), '-')
})
