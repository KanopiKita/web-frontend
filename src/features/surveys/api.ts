import { apiClient } from '@/libs/api'

import type {
  ReviewSurveySubmissionInput,
  SurveyIncidentDto,
  SurveySubmissionDto,
  SurveyTreeDto
} from './types'

export const surveysApi = {
  reviewQueue(): Promise<SurveySubmissionDto[]> {
    return apiClient.get<SurveySubmissionDto[]>('/admin/review-queue')
  },

  trees(): Promise<SurveyTreeDto[]> {
    return apiClient.get<SurveyTreeDto[]>('/trees')
  },

  incidents(): Promise<SurveyIncidentDto[]> {
    return apiClient.get<SurveyIncidentDto[]>('/admin/incidents')
  },

  detail(id: string): Promise<SurveySubmissionDto> {
    return apiClient.get<SurveySubmissionDto>(`/submissions/${encodeURIComponent(id)}`)
  },

  review(id: string, input: ReviewSurveySubmissionInput): Promise<SurveySubmissionDto> {
    return apiClient.post<SurveySubmissionDto, ReviewSurveySubmissionInput>(
      `/admin/submissions/${encodeURIComponent(id)}/review`,
      input
    )
  }
}
