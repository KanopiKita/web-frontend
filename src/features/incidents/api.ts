import { apiClient } from '@/libs/api'

import type {
  IncidentDto,
  IncidentSeverity,
  SurveyorUserDto,
  TreeOptionDto
} from './types'

export interface CreateIncidentInput {
  tree_id: string
  severity: IncidentSeverity
  description: string
}

export interface TriageIncidentInput {
  status: 'INSPECTION_ASSIGNED' | 'RESOLVED'
  assignee_id?: string
}

export const incidentsApi = {
  list(): Promise<IncidentDto[]> {
    return apiClient.get<IncidentDto[]>('/admin/incidents')
  },

  trees(): Promise<TreeOptionDto[]> {
    return apiClient.get<TreeOptionDto[]>('/trees')
  },

  surveyors(): Promise<SurveyorUserDto[]> {
    return apiClient.get<SurveyorUserDto[]>('/users')
  },

  create(input: CreateIncidentInput): Promise<IncidentDto> {
    return apiClient.post<IncidentDto, CreateIncidentInput>('/incidents', input)
  },

  triage(id: string, input: TriageIncidentInput): Promise<IncidentDto> {
    return apiClient.patch<IncidentDto, TriageIncidentInput>(
      `/admin/incidents/${encodeURIComponent(id)}/triage`,
      input
    )
  }
}
