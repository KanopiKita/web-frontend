import { apiClient } from '@/libs/api'

import type { CreateUserInput, UpdateUserInput, UserDto } from './types'

export const usersApi = {
  list(): Promise<UserDto[]> {
    return apiClient.get<UserDto[]>('/users')
  },

  create(input: CreateUserInput): Promise<UserDto> {
    return apiClient.post<UserDto, CreateUserInput>('/users', input)
  },

  update(id: string, input: UpdateUserInput): Promise<UserDto> {
    return apiClient.patch<UserDto, UpdateUserInput>(`/users/${encodeURIComponent(id)}`, input)
  },

  verify(id: string, status: 'VERIFIED' | 'REJECTED'): Promise<UserDto> {
    return apiClient.patch<UserDto, { verification_status: 'VERIFIED' | 'REJECTED' }>(
      `/users/${encodeURIComponent(id)}/verify`,
      { verification_status: status }
    )
  },

  remove(id: string): Promise<UserDto> {
    return apiClient.delete<UserDto>(`/users/${encodeURIComponent(id)}`)
  }
}
