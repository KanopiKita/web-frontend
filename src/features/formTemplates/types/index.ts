import type { FormEventHandler } from 'react'

import type { UseFormReturn } from 'react-hook-form'

export type FormTemplateStatus = 'DRAFT' | 'PUBLISHED' | 'RETIRED'

export type FormTemplateTaskType = 'tree_registration' | 'tree_inspection' | 'monitoring'

export interface FormTemplateField {
  name: string
  label: string
  type: string
  required?: boolean
  options?: string[]
  min?: number
  max?: number
}

export interface FormTemplateSchema {
  fields?: FormTemplateField[]
}

export interface FormTemplateEvidenceRules {
  min_photos?: number
  max_photos?: number
  require_gps?: boolean
}

/** Admin form template as returned by `GET /admin/form-templates`. */
export interface FormTemplateDto {
  id: string
  taskType: string
  version: number
  status: FormTemplateStatus
  schema: FormTemplateSchema | null
  evidenceRules: FormTemplateEvidenceRules | null
  checksum: string
  createdAt?: string
  updatedAt?: string
}

export interface CreateFormTemplateEvidenceRules {
  min_photos: number
  max_photos: number
  require_gps: boolean
}

export interface CreateFormTemplateInput {
  task_type: string
  version: number
  schema: FormTemplateSchema
  evidence_rules?: CreateFormTemplateEvidenceRules
  status?: 'DRAFT' | 'PUBLISHED'
}

export interface FormTemplateFieldForm {
  name: string
  label: string
  type: 'number' | 'text' | 'textarea' | 'select' | 'boolean' | 'barcode'
  required: boolean
  optionsText?: string
  min?: number
  max?: number
}

export interface FormTemplateFormValues {
  taskType: FormTemplateTaskType
  version: number
  minPhotos: number
  maxPhotos: number
  status: 'DRAFT' | 'PUBLISHED'
  fields: FormTemplateFieldForm[]
}

export interface FormTemplateFeedback {
  type: 'success' | 'error'
  message: string
}

export interface FormTemplateCardProps {
  template: FormTemplateDto
  onInspect: (template: FormTemplateDto) => void
}

export interface TemplateJsonDialogProps {
  template: FormTemplateDto | null
  onClose: () => void
}

export interface CreateTemplateDialogProps {
  open: boolean
  form: UseFormReturn<FormTemplateFormValues>
  submitting: boolean
  onClose: () => void
  onSubmit: FormEventHandler<HTMLFormElement>
}

export interface FormTemplatesPageState {
  rows: FormTemplateDto[]
  loading: boolean
  error: string | null
  feedback: FormTemplateFeedback | null
  createOpen: boolean
  submitting: boolean
  selectedTemplate: FormTemplateDto | null
  form: UseFormReturn<FormTemplateFormValues>
  openCreate: () => void
  closeCreate: () => void
  submitForm: FormEventHandler<HTMLFormElement>
  openTemplate: (template: FormTemplateDto) => void
  closeTemplate: () => void
  clearFeedback: () => void
}
