import assert from 'node:assert/strict'
import { test } from 'node:test'

import { getLoginErrorMessage, isEmailNotVerifiedError } from '../src/features/auth/errors'
import { AUTH_LOGIN_BRAND, normalizeEmail } from '../src/features/auth/lib'
import { loginSchema } from '../src/features/auth/schemas'
import { ApiError } from '../src/libs/api/errors'

test('login schema accepts a valid credential payload', () => {
  const result = loginSchema.safeParse({
    email: '  User@Example.com ',
    password: 'Password123!',
    remember: true
  })

  assert.equal(result.success, true)

  if (result.success) {
    assert.equal(result.data.email, 'User@Example.com')
    assert.equal(result.data.remember, true)
  }
})

test('login schema rejects an invalid email', () => {
  const result = loginSchema.safeParse({
    email: 'not-an-email',
    password: 'Password123!',
    remember: false
  })

  assert.equal(result.success, false)

  if (!result.success) {
    assert.ok(result.error.issues.some(issue => issue.path.join('.') === 'email'))
  }
})

test('login schema rejects an empty password', () => {
  const result = loginSchema.safeParse({
    email: 'user@example.com',
    password: '',
    remember: false
  })

  assert.equal(result.success, false)

  if (!result.success) {
    assert.ok(result.error.issues.some(issue => issue.path.join('.') === 'password'))
  }
})

test('login errors are mapped to safe user-facing messages', () => {
  assert.equal(
    getLoginErrorMessage(new ApiError('raw', { code: 'AUTH_INVALID_CREDENTIALS' })),
    'Email atau kata sandi salah.'
  )
  assert.equal(
    getLoginErrorMessage(new ApiError('raw', { code: 'AUTH_RATE_LIMITED' })),
    'Terlalu banyak percobaan masuk. Coba lagi beberapa saat.'
  )
  assert.equal(
    getLoginErrorMessage(new ApiError('raw', { code: 'NETWORK_ERROR' })),
    'Tidak dapat terhubung ke server. Periksa koneksi Anda.'
  )
})

test('login errors never expose permission or raw server messages', () => {
  assert.equal(
    getLoginErrorMessage(
      new ApiError('Role Anda tidak memiliki permission yang dibutuhkan: [trees.read]', {
        code: 'FORBIDDEN_CAPABILITY'
      })
    ),
    'Gagal masuk. Periksa email dan kata sandi Anda.'
  )
  assert.equal(
    getLoginErrorMessage(new ApiError('Unexpected server failure', { code: 'HTTP_500' })),
    'Gagal masuk. Periksa email dan kata sandi Anda.'
  )
  assert.equal(getLoginErrorMessage(new Error('plain error')), 'Gagal masuk. Periksa email dan kata sandi Anda.')
})

test('email verification errors are recognized', () => {
  assert.equal(
    isEmailNotVerifiedError(new ApiError('unverified', { code: 'AUTH_EMAIL_NOT_VERIFIED' })),
    true
  )
  assert.equal(isEmailNotVerifiedError(new ApiError('other', { code: 'AUTH_INVALID_CREDENTIALS' })), false)
  assert.equal(isEmailNotVerifiedError(new Error('plain')), false)
})

test('auth lib normalizes email and exposes login brand data', () => {
  assert.equal(normalizeEmail('  User@Example.com '), 'user@example.com')
  assert.equal(normalizeEmail('user@example.com'), 'user@example.com')
  assert.ok(AUTH_LOGIN_BRAND.headline.length > 0)
  assert.ok(AUTH_LOGIN_BRAND.points.length > 0)
})

