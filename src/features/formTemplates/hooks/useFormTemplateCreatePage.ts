'use client'

import { useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'

import { assignFieldNames, buildTemplateCreateInput, DEFAULT_TEMPLATE_FORM_VALUES } from '../lib'
import { formTemplateFormSchema } from '../schemas'
import type { FormTemplateCreatePageState, FormTemplateFeedback, FormTemplateFormValues } from '../types'
import { useFormTemplateMutations, useFormTemplatesList } from './useFormTemplates'

export function useFormTemplateCreatePage(): FormTemplateCreatePageState {
  const router = useRouter()
  const { create } = useFormTemplateMutations()
  const list = useFormTemplatesList()
  const [feedback, setFeedback] = useState<FormTemplateFeedback | null>(null)

  const form = useForm<FormTemplateFormValues>({
    resolver: zodResolver(formTemplateFormSchema) as never,
    defaultValues: {
      ...DEFAULT_TEMPLATE_FORM_VALUES,
      fields: DEFAULT_TEMPLATE_FORM_VALUES.fields.map(field => ({ ...field }))
    }
  })

  const submitForm = form.handleSubmit(async values => {
    setFeedback(null)

    try {
      let existing = list.data
      if (!existing) {
        const refetched = await list.refetch()
        existing = refetched.data ?? []
      }

      // Versi tidak ditampilkan ke pengguna; nomor versi dihitung otomatis
      // sebagai versi berikutnya untuk tipe tugas yang sama.
      const nextVersion =
        existing
          .filter(template => template.taskType === values.taskType)
          .reduce((max, template) => Math.max(max, template.version), 0) + 1

      const prepared = {
        ...values,
        version: nextVersion,
        fields: assignFieldNames(values.fields || [])
      }

      await create.mutateAsync(buildTemplateCreateInput(prepared))
      router.push('/dashboard/master/form-templates')
    } catch (submitError) {
      setFeedback({
        type: 'error',
        message: submitError instanceof Error ? submitError.message : 'Gagal membuat versi template baru.'
      })
    }
  })

  return {
    form,
    submitting: create.isPending,
    feedback,
    submitForm,
    clearFeedback: () => setFeedback(null)
  }
}
