'use client'

import { useState } from 'react'

import type { FormTemplateDto, FormTemplatesPageState } from '../types'
import { useFormTemplatesList } from './useFormTemplates'

export function useFormTemplatesPage(): FormTemplatesPageState {
  const list = useFormTemplatesList()
  const [selectedTemplate, setSelectedTemplate] = useState<FormTemplateDto | null>(null)

  return {
    rows: list.data ?? [],
    loading: list.isPending,
    error: list.error instanceof Error ? list.error.message : null,
    selectedTemplate,
    openTemplate: setSelectedTemplate,
    closeTemplate: () => setSelectedTemplate(null)
  }
}
