import { apiClient } from '@/libs/api'

import type { AssignmentDto, CalendarAreaDto, CalendarUserDto, CreateAssignmentInput } from './types'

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
