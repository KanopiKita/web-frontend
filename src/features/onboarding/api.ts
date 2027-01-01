import { apiClient } from '@/libs/api'

import type {
  AdminOnboardingApplication,
  OnboardingApplication,
  OnboardingDocumentUpload,
  ReviewOnboardingInput,
  SaveOnboardingInput
} from './types'

export interface UploadOnboardingDocumentInput {
  kind: string
  name: string
  mime: 'application/pdf' | 'image/jpeg' | 'image/png'
  base64: string
}

export const onboardingApi = {
  getMine(): Promise<OnboardingApplication> {
    return apiClient.get<OnboardingApplication>('/onboarding')
  },

  saveDraft(input: SaveOnboardingInput): Promise<OnboardingApplication> {
    return apiClient.patch<OnboardingApplication, SaveOnboardingInput>('/onboarding/draft', input)
  },

  uploadDocument(input: UploadOnboardingDocumentInput): Promise<OnboardingDocumentUpload> {
    return apiClient.post<OnboardingDocumentUpload, UploadOnboardingDocumentInput>(
      '/onboarding/documents/upload',
      input
    )
  },

  submit(input: SaveOnboardingInput): Promise<OnboardingApplication> {
    return apiClient.post<OnboardingApplication, SaveOnboardingInput>('/onboarding/submit', input)
  },

  listForReview(): Promise<AdminOnboardingApplication[]> {
    return apiClient.get<AdminOnboardingApplication[]>('/admin/onboarding')
  },

  review(id: string, input: ReviewOnboardingInput): Promise<OnboardingApplication> {
    return apiClient.post<OnboardingApplication, ReviewOnboardingInput>(
      `/admin/onboarding/${id}/review`,
      input
    )
  }
}
