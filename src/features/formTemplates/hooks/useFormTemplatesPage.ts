'use client'

import { useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import { buildTemplateCreateInput, DEFAULT_TEMPLATE_FORM_VALUES } from '../lib'
import { formTemplateFormSchema } from '../schemas'
import type {
  FormTemplateDto,
  FormTemplateFeedback,
  FormTemplateFormValues,
  FormTemplatesPageState
} from '../types'
import { useFormTemplateMutations, useFormTemplatesList } from './useFormTemplates'

export function useFormTemplatesPage(): FormTemplatesPageState {
  const list = useFormTemplatesList()
  const { create } = useFormTemplateMutations()
  const [feedback, setFeedback] = useState<FormTemplateFeedback | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<FormTemplateDto | null>(null)

  const form = useForm<FormTemplateFormValues>({
    resolver: zodResolver(formTemplateFormSchema) as never,
    defaultValues: {
      ...DEFAULT_TEMPLATE_FORM_VALUES,
      fields: DEFAULT_TEMPLATE_FORM_VALUES.fields.map(field => ({ ...field }))
    }
  })

  const error = list.error instanceof Error ? list.error.message : null

  const openCreate = () => {
    form.reset({
      ...DEFAULT_TEMPLATE_FORM_VALUES,
      fields: DEFAULT_TEMPLATE_FORM_VALUES.fields.map(field => ({ ...field }))
    })
    setCreateOpen(true)
  }
  const closeCreate = () => setCreateOpen(false)

  const submitForm = form.handleSubmit(async values => {
    setFeedback(null)

    try {
      await create.mutateAsync(buildTemplateCreateInput(values))
      setCreateOpen(false)
      setFeedback({
        type: 'success',
        message:
          values.status === 'DRAFT'
            ? `Draft template form "${values.taskType}" v${values.version} berhasil disimpan.`
            : `Template form "${values.taskType}" v${values.version} berhasil diterbitkan!`
      })
    } catch (submitError) {
      setFeedback({
        type: 'error',
        message: submitError instanceof Error ? submitError.message : 'Gagal membuat versi template baru.'
      })
    }
  })

  return {
    rows: list.data ?? [],
    loading: list.isPending,
    error,
    feedback,
    createOpen,
    submitting: create.isPending,
    selectedTemplate,
    form,
    openCreate,
    closeCreate,
    submitForm,
    openTemplate: setSelectedTemplate,
    closeTemplate: () => setSelectedTemplate(null),
    clearFeedback: () => setFeedback(null)
  }
}
