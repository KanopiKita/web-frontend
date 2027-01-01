import { apiClient } from '@/libs/api'

import type {
  AssignmentDto,
  CalendarAreaDto,
  CalendarTemplateOption,
  CalendarTreeOption,
  CalendarUserDto,
  CreateAssignmentInput
} from './types'

export const calendarApi = {
  listAssignments(): Promise<AssignmentDto[]> {
    return apiClient.get<AssignmentDto[]>('/admin/assignments')
  },

  listAreas(): Promise<CalendarAreaDto[]> {
    return apiClient.get<CalendarAreaDto[]>('/admin/areas')
  },

  listUsers(): Promise<CalendarUserDto[]> {
    return apiClient.get<CalendarUserDto[]>('/users')
  },

  listTemplates(): Promise<CalendarTemplateOption[]> {
    return apiClient.get<CalendarTemplateOption[]>('/form-templates')
  },

  async listTreesByArea(areaId: string): Promise<CalendarTreeOption[]> {
    const trees = await apiClient.get<
      { id: string; treeCode?: string; tree_code?: string; species?: { localName?: string; local_name?: string } }[]
    >(`/trees?published=true&area_id=${encodeURIComponent(areaId)}`)
    return (trees || []).map(tree => ({
      id: tree.id,
      treeCode: tree.treeCode || tree.tree_code || tree.id,
      species: tree.species?.localName || tree.species?.local_name || ''
    }))
  },

  createAssignment(input: CreateAssignmentInput): Promise<AssignmentDto> {
    return apiClient.post<AssignmentDto, CreateAssignmentInput>('/admin/assignments', input)
  },

  cancelAssignment(id: string, reason: string): Promise<AssignmentDto> {
    return apiClient.post<AssignmentDto, { reason: string }>(
      `/admin/assignments/${encodeURIComponent(id)}/cancel`,
      { reason }
    )
  },

  startAssignment(id: string): Promise<AssignmentDto> {
    return apiClient.post<AssignmentDto>(`/assignments/${encodeURIComponent(id)}/start`)
  }
}
