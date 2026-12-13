'use client'

import { useQueries, useQuery } from '@tanstack/react-query'

import { evidenceApi } from '../api'
import { evidenceKeys } from '../queryKeys'

export function useEvidencePage() {
  const evidence = useQuery({
    queryKey: evidenceKeys.list(),
    queryFn: () => evidenceApi.list(),
    staleTime: 30_000
  })
  const areas = useQuery({
    queryKey: evidenceKeys.areas(),
    queryFn: () => evidenceApi.areas(),
    staleTime: 60_000
  })
  const images = (evidence.data ?? []).filter(item => item.mime.startsWith('image/'))
  const urls = useQueries({
    queries: images.map(item => ({
      queryKey: evidenceKeys.url(item.id),
      queryFn: () => evidenceApi.url(item.id),
      staleTime: 10 * 60_000,
      retry: 0
    }))
  })
  const urlMap: Record<string, string> = {}
  const errorMap: Record<string, string> = {}

  images.forEach((item, index) => {
    const query = urls[index]
    if (query.data?.url) urlMap[item.id] = query.data.url
    if (query.error) {
      errorMap[item.id] = query.error instanceof Error ? query.error.message : 'Foto gagal dimuat.'
    }
  })

  return {
    evidence: evidence.data ?? [],
    areas: areas.data ?? [],
    urls: urlMap,
    errors: errorMap,
    loading: evidence.isPending || areas.isPending,
    error: evidence.error ?? areas.error
  }
}
