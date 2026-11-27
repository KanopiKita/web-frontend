'use client'

import { useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query'

export interface UseOptimisticOptions<TData, TVariables, TQueryData> {
  queryKey: QueryKey
  mutationFn: (variables: TVariables) => Promise<TData>
  optimisticUpdate: (current: TQueryData | undefined, variables: TVariables) => TQueryData
  invalidate?: boolean
}

/**
 * TanStack mutation wrapper with cache-first optimistic updates.
 * On error, previous cache data is restored (or refetched when no snapshot exists).
 */
export function useOptimistic<TData, TError = Error, TVariables = void, TQueryData = unknown>(
  options: UseOptimisticOptions<TData, TVariables, TQueryData>
) {
  const queryClient = useQueryClient()

  return useMutation<TData, TError, TVariables, { previous: TQueryData | undefined }>({
    mutationFn: options.mutationFn,
    onMutate: async variables => {
      await queryClient.cancelQueries({ queryKey: options.queryKey })

      const previous = queryClient.getQueryData<TQueryData>(options.queryKey)

      queryClient.setQueryData<TQueryData>(options.queryKey, current =>
        options.optimisticUpdate(current, variables)
      )

      return { previous }
    },
    onError: (_error, _variables, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(options.queryKey, context.previous)

        return
      }

      void queryClient.invalidateQueries({ queryKey: options.queryKey })
    },
    onSettled: async () => {
      if (options.invalidate !== false) {
        await queryClient.invalidateQueries({ queryKey: options.queryKey })
      }
    }
  })
}
