'use client'

import { useQuery } from '@tanstack/react-query'

import { useOptimistic } from '@/hooks/useOptimistic'

import { usersApi } from '../api'
import { usersQueryKeys } from '../queryKeys'
import type { CreateUserInput, UpdateUserInput, UserDto } from '../types'

export function useUsers() {
  const usersQuery = useQuery({
    queryKey: usersQueryKeys.list(),
    queryFn: usersApi.list
  })

  const createUser = useOptimistic<UserDto, Error, CreateUserInput, UserDto[]>({
    queryKey: usersQueryKeys.list(),
    mutationFn: usersApi.create,
    optimisticUpdate: (current, input) => [
      ...(current || []),
      {
        id: `optimistic-${Date.now()}`,
        name: input.name,
        email: input.email,
        phone: input.phone || null,
        status: 'ACTIVE',
        platformVerification: 'PENDING',
        createdAt: new Date().toISOString(),
        memberships: []
      }
    ]
  })

  const updateUser = useOptimistic<
    UserDto,
    Error,
    { id: string; input: UpdateUserInput },
    UserDto[]
  >({
    queryKey: usersQueryKeys.list(),
    mutationFn: ({ id, input }) => usersApi.update(id, input),
    optimisticUpdate: (current, { id, input }) =>
      (current || []).map(user =>
        user.id === id
          ? { ...user, name: input.name ?? user.name, phone: input.phone ?? user.phone }
          : user
      )
  })

  const verifyUser = useOptimistic<
    UserDto,
    Error,
    { id: string; status: 'VERIFIED' | 'REJECTED' },
    UserDto[]
  >({
    queryKey: usersQueryKeys.list(),
    mutationFn: ({ id, status }) => usersApi.verify(id, status),
    optimisticUpdate: (current, { id, status }) =>
      (current || []).map(user =>
        user.id === id ? { ...user, platformVerification: status } : user
      )
  })

  const deleteUser = useOptimistic<UserDto, Error, string, UserDto[]>({
    queryKey: usersQueryKeys.list(),
    mutationFn: usersApi.remove,
    optimisticUpdate: (current, id) => (current || []).filter(user => user.id !== id)
  })

  return {
    usersQuery,
    createUser,
    updateUser,
    verifyUser,
    deleteUser
  }
}
