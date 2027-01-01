import { apiClient } from '@/libs/api'

import type {
  IncidentDto,
  IncidentDetail,
  IncidentSeverity,
  TriageIncidentInput,
  TreeOptionDto
} from './types'

export interface CreateIncidentInput {
  tree_id: string
  severity: IncidentSeverity
  description: string
}

export const incidentsApi = {
  list(): Promise<IncidentDto[]> {
    return apiClient.get<IncidentDto[]>('/admin/incidents')
  },

  trees(): Promise<TreeOptionDto[]> {
    return apiClient.get<TreeOptionDto[]>('/trees')
  },

  detail(id: string): Promise<IncidentDetail> {
    return apiClient.get<IncidentDetail>(`/admin/incidents/${encodeURIComponent(id)}`)
  },

  evidenceUrl(id: string): Promise<{ url: string }> {
    return apiClient.get<{ url: string }>(`/evidence/${encodeURIComponent(id)}/url`)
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
