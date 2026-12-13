'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

import { toCertificateRow } from '../lib'
import type { CertificateRow, CertificateVerificationDto, CertificatesPageState } from '../types'
import { useCertificatesList, useVerifyCertificate } from './useCertificates'

const LOAD_ERROR_FALLBACK = 'Gagal memuat sertifikat.'
const VERIFY_ERROR_FALLBACK = 'Sertifikat tidak ditemukan atau token tidak valid.'
const INACTIVE_CERTIFICATE_MESSAGE = 'Sertifikat tidak aktif atau telah dicabut.'
const INVALID_ROW_MESSAGE = 'Sertifikat tidak aktif.'

export function useCertificatesPage(): CertificatesPageState {
  const list = useCertificatesList()
  const verify = useVerifyCertificate()
  const [verifyInput, setVerifyInput] = useState('')
  const [verifying, setVerifying] = useState(false)
  const [verifyResult, setVerifyResult] = useState<CertificateVerificationDto | null>(null)
  const [verifyError, setVerifyError] = useState<string | null>(null)
  const [previewCert, setPreviewCert] = useState<CertificateRow | null>(null)
  const loadErrorApplied = useRef(false)

  const rows = useMemo(() => (list.data ?? []).map(toCertificateRow), [list.data])

  // Surface the initial load failure in the same spot as the legacy page.
  useEffect(() => {
    if (!list.error || loadErrorApplied.current) return

    loadErrorApplied.current = true
    setVerifyError(list.error instanceof Error ? list.error.message : LOAD_ERROR_FALLBACK)
  }, [list.error])

  const submitVerification: CertificatesPageState['submitVerification'] = event => {
    event.preventDefault()

    const token = verifyInput.trim()

    if (!token) return

    setVerifyResult(null)
    setVerifyError(null)
    setVerifying(true)

    verify.mutate(token, {
      onSuccess: result => {
        if (!result.valid) {
          setVerifyError(INACTIVE_CERTIFICATE_MESSAGE)
          return
        }

        setVerifyResult(result)
      },
      onError: error => setVerifyError(error.message || VERIFY_ERROR_FALLBACK),
      onSettled: () => setVerifying(false)
    })
  }

  const validateRow = (certificate: CertificateRow) => {
    setVerifyInput(certificate.id)
    setVerifyError(null)

    verify.mutate(certificate.id, {
      onSuccess: result => {
        if (!result.valid) {
          setVerifyResult(null)
          setVerifyError(INVALID_ROW_MESSAGE)
          return
        }

        setVerifyResult(result)
      },
      onError: error => {
        setVerifyResult(null)
        setVerifyError(error.message || VERIFY_ERROR_FALLBACK)
      }
    })
  }

  return {
    rows,
    loading: list.isPending,
    verifyInput,
    verifying,
    verifyResult,
    verifyError,
    previewCert,
    setVerifyInput,
    submitVerification,
    validateRow,
    openPreview: certificate => setPreviewCert(certificate),
    closePreview: () => setPreviewCert(null)
  }
}
