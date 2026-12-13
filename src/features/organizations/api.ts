import { apiClient } from '@/libs/api'

import type {
  OrganizationDto,
  OrganizationInput,
  OrganizationMemberDto,
  OrganizationRoleDto,
  OrganizationUserOption,
  OrganizationVerificationStatus,
  SetOrganizationMembershipInput
} from './types'

export const organizationsApi = {
  list(): Promise<OrganizationDto[]> {
    return apiClient.get<OrganizationDto[]>('/organizations')
  },

  create(input: OrganizationInput): Promise<OrganizationDto> {
    return apiClient.post<OrganizationDto, OrganizationInput>('/organizations', input)
  },

  update(organizationId: string, input: OrganizationInput): Promise<OrganizationDto> {
    return apiClient.patch<OrganizationDto, OrganizationInput>(
      `/organizations/${encodeURIComponent(organizationId)}`,
      input
    )
  },

  verify(organizationId: string, status: OrganizationVerificationStatus): Promise<OrganizationDto> {
    return apiClient.patch<OrganizationDto, { verification_status: OrganizationVerificationStatus }>(
      `/organizations/${encodeURIComponent(organizationId)}/verify`,
      { verification_status: status }
    )
  },

  listMembers(organizationId: string): Promise<OrganizationMemberDto[]> {
    return apiClient.get<OrganizationMemberDto[]>(
      `/organizations/${encodeURIComponent(organizationId)}/members`
    )
  },

  listUserOptions(): Promise<OrganizationUserOption[]> {
    return apiClient.get<OrganizationUserOption[]>('/users')
  },

  listRoles(): Promise<OrganizationRoleDto[]> {
    return apiClient.get<OrganizationRoleDto[]>('/roles')
  },

  setMembership(
    organizationId: string,
    userId: string,
    input: SetOrganizationMembershipInput
  ): Promise<void> {
    return apiClient.put<void, SetOrganizationMembershipInput>(
      `/organizations/${encodeURIComponent(organizationId)}/members/${encodeURIComponent(userId)}`,
      input
    )
  }
}
