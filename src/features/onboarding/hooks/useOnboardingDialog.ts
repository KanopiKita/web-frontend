'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

import { useRouter } from 'next/navigation'

import { useForm } from 'react-hook-form'

import { onboardingApi } from '../api'
import { useOnboarding } from './useOnboarding'
import { getOnboardingErrorMessage } from '../errors'
import {
  buildOnboardingDocuments,
  getAccountType,
  getDocumentRequirements,
  requiresDocuments,
  requiresReview,
  toFormValues,
  toOnboardingData
} from '../lib'
import {
  basicInfoSchema,
  mapBasicInfoErrors,
  roleStepSchema,
  validateDocuments
} from '../schemas'
import type {
  AdopterAccountType,
  AdopterKind,
  OnboardingApplication,
  OnboardingDocumentInput,
  OnboardingDocumentUpload,
  OnboardingFormValues,
  OnboardingRole,
  OnboardingStep
} from '../types'

const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024
const ALLOWED_DOCUMENT_MIME = ['application/pdf', 'image/jpeg', 'image/png'] as const
type AllowedMime = (typeof ALLOWED_DOCUMENT_MIME)[number]

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = String(reader.result || '')
      resolve(result.split(',')[1] || '')
    }
    reader.onerror = () => reject(new Error('Gagal membaca file.'))
    reader.readAsDataURL(file)
  })
}

const DEFAULT_FORM: OnboardingFormValues = {
  role: '',
  adopterKind: 'INDIVIDUAL',
  fullName: '',
  phone: '',
  provinceCode: '',
  provinceName: '',
  regencyCode: '',
  regencyName: '',
  districtCode: '',
  districtName: '',
  companyName: '',
  interestReason: '',
  cooperationScheme: '',
  organizationName: '',
  organizationType: 'COMMUNITY',
  areaName: '',
  areaLocation: '',
  areaCategory: '',
  areaSubcategory: '',
  areaType: '',
  surveyorActivityType: '',
  experience: ''
}

export function useOnboardingDialog(onClose: () => void) {
  const router = useRouter()
  const { query, saveDraft, submit } = useOnboarding()

  const [step, setStep] = useState<OnboardingStep>('role')
  const [roleError, setRoleError] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [documentValues, setDocumentValues] = useState<Record<string, string>>({})
  const [documentErrors, setDocumentErrors] = useState<Record<string, string>>({})
  const [documentUploads, setDocumentUploads] = useState<Record<string, OnboardingDocumentUpload>>({})
  const [documentUploadErrors, setDocumentUploadErrors] = useState<Record<string, string>>({})
  const [uploadingKind, setUploadingKind] = useState<string | null>(null)
  const hydrated = useRef(false)
  const submittedInSession = useRef(false)

  const form = useForm<OnboardingFormValues>({ defaultValues: DEFAULT_FORM })

  const role = form.watch('role') as OnboardingRole | ''
  const adopterKind = form.watch('adopterKind') as AdopterKind
  const accountType: AdopterAccountType = getAccountType(adopterKind)
  const application = query.data

  useEffect(() => {
    if (!application || hydrated.current) return

    hydrated.current = true
    form.reset(toFormValues(application))
    setDocumentValues(
      Object.fromEntries(
        application.documents
          .filter(document => !document.object_key)
          .map(document => [document.kind, document.url])
      )
    )
    setDocumentUploads(
      Object.fromEntries(
        application.documents
          .filter(document => document.object_key)
          .map(document => [
            document.kind,
            {
              kind: document.kind,
              name: document.name,
              url: document.url,
              object_key: document.object_key!,
              mime: (document.mime || 'application/pdf') as OnboardingDocumentUpload['mime'],
              size: document.size || 0
            }
          ])
      )
    )

    if (application.status === 'APPROVED') setStep('welcome')
    else if (['PENDING', 'NEEDS_REVISION', 'REJECTED'].includes(application.status)) setStep('status')
    else if (application.requested_role) setStep('info')
  }, [application, form])

  useEffect(() => {
    if (application) {
      if (application.status === 'APPROVED') {
        if (!submittedInSession.current) setStep('welcome')
      } else if (['PENDING', 'NEEDS_REVISION', 'REJECTED'].includes(application.status)) {
        setStep('status')
      }
    }
  }, [application])

  const requirements = useMemo(
    () => getDocumentRequirements(role, accountType),
    [role, accountType]
  )

  const steps = useMemo<OnboardingStep[]>(() => {
    const list: OnboardingStep[] = ['role', 'info']

    if (requiresDocuments(role, accountType)) list.push('documents')

    if (role && requiresReview(role, accountType)) list.push('status')

    list.push('welcome')

    return list
  }, [role, accountType])

  const activeStep = Math.max(steps.indexOf(step), 0)

  const buildPayload = (): {
    requested_role: OnboardingRole
    account_type: AdopterAccountType
    data: Record<string, unknown>
    documents: OnboardingDocumentInput[]
  } => {
    const values = form.getValues()

    return {
      requested_role: values.role as OnboardingRole,
      account_type: accountType,
      data: toOnboardingData(values),
      documents: buildOnboardingDocuments(
        values.role,
        accountType,
        documentValues,
        requirements,
        documentUploads
      )
    }
  }

  const submitApplication = async () => {
    const payload = buildPayload()

    try {
      const result = await submit.mutateAsync(payload)

      submittedInSession.current = true

      const needsReviewStatus =
        (role && requiresReview(role, accountType)) ||
        ['PENDING', 'NEEDS_REVISION', 'REJECTED'].includes(result.status)

      setStep(needsReviewStatus ? 'status' : 'welcome')
    } catch (error) {
      setErrorMessage(getOnboardingErrorMessage(error, 'Gagal mengirim pengajuan onboarding.'))
    }
  }

  const goNext = async () => {
    setErrorMessage(null)

    if (step === 'role') {
      const parsed = roleStepSchema.safeParse({ role })

      if (!parsed.success) {
        setRoleError(parsed.error.issues[0]?.message || 'Pilih salah satu peran.')

        return
      }

      setRoleError(null)
      setStep('info')

      return
    }

    if (step === 'info') {
      if (!role) {
        setStep('role')

        return
      }

      const parsed = basicInfoSchema(role, accountType).safeParse(form.getValues())

      if (!parsed.success) {
        const errors = mapBasicInfoErrors(parsed.error.issues)

        Object.entries(errors).forEach(([field, message]) => {
          form.setError(field as keyof OnboardingFormValues, { message })
        })

        return
      }

      try {
        await saveDraft.mutateAsync(buildPayload())
      } catch (error) {
        setErrorMessage(getOnboardingErrorMessage(error, 'Gagal menyimpan draft onboarding.'))

        return
      }

      if (requiresDocuments(role, accountType)) setStep('documents')
      else await submitApplication()

      return
    }

    if (step === 'documents') {
      const errors = validateDocuments(
        requirements,
        documentValues,
        Object.keys(documentUploads).filter(kind => Boolean(documentUploads[kind]?.object_key))
      )

      if (Object.keys(errors).length > 0) {
        setDocumentErrors(errors)

        return
      }

      setDocumentErrors({})

      try {
        await saveDraft.mutateAsync(buildPayload())
      } catch (error) {
        setErrorMessage(getOnboardingErrorMessage(error, 'Gagal menyimpan dokumen onboarding.'))

        return
      }

      await submitApplication()
    }
  }

  const goBack = () => {
    setErrorMessage(null)

    if (step === 'info') setStep('role')
    else if (step === 'documents') setStep('info')
    else if (step === 'status') setStep('info')
  }

  const selectRole = (value: OnboardingRole) => {
    form.setValue('role', value, { shouldDirty: true })
    form.clearErrors()
    setRoleError(null)
  }

  const changeAdopterKind = (value: AdopterKind) => {
    form.setValue('adopterKind', value, { shouldDirty: true })

    if (value === 'INDIVIDUAL') {
      form.setValue('companyName', '', { shouldDirty: true })
      form.setValue('interestReason', '', { shouldDirty: true })
      form.setValue('cooperationScheme', '', { shouldDirty: true })
    }
  }

  const changeDocument = (kind: string, url: string) => {
    setDocumentValues(current => ({ ...current, [kind]: url }))
    setDocumentUploads(current => {
      if (!current[kind]) return current
      const next = { ...current }

      delete next[kind]

      return next
    })
    setDocumentErrors(current => {
      const next = { ...current }

      delete next[kind]

      return next
    })
    setDocumentUploadErrors(current => {
      const next = { ...current }

      delete next[kind]

      return next
    })
  }

  const uploadDocument = async (kind: string, file: File) => {
    setDocumentUploadErrors(current => {
      const next = { ...current }

      delete next[kind]

      return next
    })

    const mime = file.type as AllowedMime

    if (!ALLOWED_DOCUMENT_MIME.includes(mime)) {
      setDocumentUploadErrors(current => ({
        ...current,
        [kind]: 'Format file harus PDF, JPG, atau PNG.'
      }))

      return
    }

    if (file.size > MAX_DOCUMENT_BYTES) {
      setDocumentUploadErrors(current => ({
        ...current,
        [kind]: 'Ukuran file maksimal 5 MB.'
      }))

      return
    }

    setUploadingKind(kind)

    try {
      const base64 = await fileToBase64(file)

      const uploaded = await onboardingApi.uploadDocument({
        kind,
        name: file.name,
        mime,
        base64
      })

      setDocumentUploads(current => ({ ...current, [kind]: uploaded }))
      setDocumentValues(current => ({ ...current, [kind]: '' }))
      setDocumentErrors(current => {
        const next = { ...current }

        delete next[kind]

        return next
      })
    } catch (error) {
      setDocumentUploadErrors(current => ({
        ...current,
        [kind]:
          error instanceof Error ? error.message : 'Gagal mengunggah dokumen. Silakan coba lagi.'
      }))
    } finally {
      setUploadingKind(null)
    }
  }

  const removeDocumentUpload = (kind: string) => {
    setDocumentUploads(current => {
      const next = { ...current }

      delete next[kind]

      return next
    })
  }

  const refreshStatus = async () => {
    await query.refetch()
  }

  const finish = () => {
    onClose()
    router.push('/dashboard')
    router.refresh()
  }

  const continueFromStatus = () => {
    if (application?.status === 'APPROVED') setStep('welcome')
  }

  const revise = () => {
    setErrorMessage(null)
    setStep('info')
  }

  return {
    application: application as OnboardingApplication | undefined,
    step,
    steps,
    activeStep,
    form,
    role,
    adopterKind,
    accountType,
    roleError,
    errorMessage,
    documentValues,
    documentErrors,
    documentUploads,
    documentUploadErrors,
    uploadingKind,
    requirements,
    isSaving: saveDraft.isPending,
    isSubmitting: submit.isPending,
    isRefreshing: query.isFetching,
    selectRole,
    changeAdopterKind,
    changeDocument,
    uploadDocument: (kind: string, file: File) => void uploadDocument(kind, file),
    removeDocumentUpload,
    goNext,
    goBack,
    refreshStatus,
    continueFromStatus,
    revise,
    finish,
    onClose
  }
}
