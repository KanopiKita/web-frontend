import assert from 'node:assert/strict'
import { test } from 'node:test'

import { getIndonesianErrorMessage, stripErrorCodes, toIndonesianMessage } from '../src/libs/errors/id'

test('maps known error codes to Indonesian without exposing codes', () => {
  assert.equal(
    getIndonesianErrorMessage({ code: 'FORBIDDEN_CAPABILITY', message: 'Forbidden resource' }),
    'Akun Anda belum memiliki izin untuk melakukan tindakan ini.'
  )
  assert.equal(
    getIndonesianErrorMessage({ code: 'AUTH_TOKEN_EXPIRED', message: 'Token expired' }),
    'Sesi Anda sudah berakhir. Silakan masuk kembali.'
  )
})

test('translates technical server terms to Indonesian', () => {
  assert.equal(toIndonesianMessage('Evidence tidak ditemukan.'), 'Bukti lapangan tidak ditemukan.')
  assert.equal(
    toIndonesianMessage('Template sesuai jenis tugas harus dipublikasikan terlebih dahulu.'),
    'Format formulir sesuai jenis tugas harus dipublikasikan terlebih dahulu.'
  )
  assert.equal(
    toIndonesianMessage('Permission masih diberikan ke role.'),
    'Izin akses masih diberikan ke peran.'
  )
  assert.equal(
    toIndonesianMessage('Checksum berkas pada penyimpanan belum dapat diverifikasi.'),
    'Keaslian berkas pada penyimpanan belum dapat diverifikasi.'
  )
  assert.equal(
    toIndonesianMessage('Hanya Super Admin yang dapat memberikan role sistem.'),
    'Hanya Administrator Utama yang dapat memberikan peran sistem.'
  )
})

test('never returns raw English/network errors or error codes', () => {
  assert.equal(
    getIndonesianErrorMessage({ status: 500, message: 'Request failed with status code 500' }),
    'Terjadi kesalahan pada sistem. Silakan coba lagi.'
  )
  assert.equal(
    getIndonesianErrorMessage({ message: 'Network Error' }),
    'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.'
  )
  assert.equal(
    getIndonesianErrorMessage({ message: 'Invalid credentials' }),
    'Terjadi kesalahan. Silakan coba lagi.'
  )
  assert.equal(stripErrorCodes('Data tidak valid (VALIDATION_FAILED)'), 'Data tidak valid')
})
