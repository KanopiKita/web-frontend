'use client'

import { useMutation, useQuery } from '@tanstack/react-query'

import { certificatesApi } from '../api'
import { certificateKeys } from '../queryKeys'

export function useCertificatesList() {
  return useQuery({
    queryKey: certificateKeys.list(),
    queryFn: () => certificatesApi.list(),
    staleTime: 30_000,
    retry: 0
  })
}

export function useVerifyCertificate() {
  return useMutation({
    mutationFn: (token: string) => certificatesApi.verify(token)
  })
}
