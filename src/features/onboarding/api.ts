import { apiClient } from '@/libs/api'

import type { OnboardingApplication, SaveOnboardingInput } from './types'

export const onboardingApi = {
  getMine(): Promise<OnboardingApplication> {
    return apiClient.get<OnboardingApplication>('/onboarding')
  },

  saveDraft(input: SaveOnboardingInput): Promise<OnboardingApplication> {
    return apiClient.patch<OnboardingApplication, SaveOnboardingInput>('/onboarding/draft', input)
  },

  submit(input: SaveOnboardingInput): Promise<OnboardingApplication> {
    return apiClient.post<OnboardingApplication, SaveOnboardingInput>('/onboarding/submit', input)
  }
}
