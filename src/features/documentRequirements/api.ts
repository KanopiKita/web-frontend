import { apiClient } from '@/libs/api'

import type {
  CreateDocumentRequirementInput,
  DocumentRequirementDto,
  UpdateDocumentRequirementInput
} from './types'

export const documentRequirementsApi = {
  list(): Promise<DocumentRequirementDto[]> {
    return apiClient.get<DocumentRequirementDto[]>('/admin/onboarding/document-requirements')
  },

  create(input: CreateDocumentRequirementInput): Promise<DocumentRequirementDto> {
    return apiClient.post<DocumentRequirementDto, CreateDocumentRequirementInput>(
      '/admin/onboarding/document-requirements',
      input
    )
  },

  update(id: string, input: UpdateDocumentRequirementInput): Promise<DocumentRequirementDto> {
    return apiClient.patch<DocumentRequirementDto, UpdateDocumentRequirementInput>(
      `/admin/onboarding/document-requirements/${encodeURIComponent(id)}`,
      input
    )
  },

  remove(id: string): Promise<{ id: string; deleted: boolean }> {
    return apiClient.delete<{ id: string; deleted: boolean }>(
      `/admin/onboarding/document-requirements/${encodeURIComponent(id)}`
    )
  }
}
