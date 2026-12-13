import 'server-only'

import { cache } from 'react'

import { QueryClient } from '@tanstack/react-query'

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        retry: 0
      }
    }
  })
}

export const getQueryClient = cache(makeQueryClient)
