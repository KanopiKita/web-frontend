import { apiClient } from '@/libs/api'

import type { CreateFormTemplateInput, FormTemplateDto } from './types'

export const formTemplatesApi = {
  list(): Promise<FormTemplateDto[]> {
    return apiClient.get<FormTemplateDto[]>('/admin/form-templates')
  },

  create(input: CreateFormTemplateInput): Promise<FormTemplateDto> {
    return apiClient.post<FormTemplateDto, CreateFormTemplateInput>('/admin/form-templates', input)
  }
}
