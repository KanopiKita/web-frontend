'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useOptimistic } from '@/hooks/useOptimistic'

import { organizationsApi } from '../api'
import { organizationsQueryKeys } from '../queryKeys'
import type {
  AddOrganizationMemberInput,
  OrganizationDto,
  OrganizationInput,
  OrganizationVerificationStatus
} from '../types'

export function useOrganizations() {
  const organizationsQuery = useQuery({
    queryKey: organizationsQueryKeys.list(),
    queryFn: organizationsApi.list
  })

  const createOrganization = useOptimistic<OrganizationDto, Error, OrganizationInput, OrganizationDto[]>({
    queryKey: organizationsQueryKeys.list(),
    mutationFn: organizationsApi.create,
    optimisticUpdate: (current, input) => [
      ...(current ?? []),
      {
        id: `optimistic-${Date.now()}`,
        name: input.name,
        type: input.type,
        verifyStatus: 'PENDING',
        contact: input.contact
      }
    ]
  })

  const updateOrganization = useOptimistic<
    OrganizationDto,
    Error,
    { organizationId: string; input: OrganizationInput },
    OrganizationDto[]
  >({
    queryKey: organizationsQueryKeys.list(),
    mutationFn: ({ organizationId, input }) => organizationsApi.update(organizationId, input),
    optimisticUpdate: (current, { organizationId, input }) =>
      (current ?? []).map(organization =>
        organization.id === organizationId
          ? { ...organization, name: input.name, type: input.type, contact: input.contact }
          : organization
      )
  })

  const verifyOrganization = useOptimistic<
    OrganizationDto,
    Error,
    { organizationId: string; status: OrganizationVerificationStatus },
    OrganizationDto[]
  >({
    queryKey: organizationsQueryKeys.list(),
    mutationFn: ({ organizationId, status }) => organizationsApi.verify(organizationId, status),
    optimisticUpdate: (current, { organizationId, status }) =>
      (current ?? []).map(organization =>
        organization.id === organizationId
          ? { ...organization, verifyStatus: status }
          : organization
      )
  })

  return { organizationsQuery, createOrganization, updateOrganization, verifyOrganization }
}

export function useOrganizationMembers(organizationId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: organizationsQueryKeys.members(organizationId ?? ''),
    queryFn: () => {
      if (!organizationId) throw new Error('Organisasi tidak dipilih.')

      return organizationsApi.listMembers(organizationId)
    },
    enabled: enabled && Boolean(organizationId)
  })
}

export function useOrganizationUserOptions(enabled: boolean) {
  return useQuery({
    queryKey: organizationsQueryKeys.userOptions(),
    queryFn: organizationsApi.listUserOptions,
    enabled
  })
}

export function useAddOrganizationMember() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ organizationId, userId, roleCode }: AddOrganizationMemberInput) => {
      const roles = await organizationsApi.listRoles()
      const role = roles.find(item => item.code === roleCode)

      if (!role) throw new Error('Role tidak tersedia. Muat ulang katalog role.')

      await organizationsApi.setMembership(organizationId, userId, { role_id: role.id, status: 'active' })
    },
    onSuccess: (_data, variables) =>
      queryClient.invalidateQueries({
        queryKey: organizationsQueryKeys.members(variables.organizationId)
      })
  })
}
