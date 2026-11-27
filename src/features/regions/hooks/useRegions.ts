'use client'

import { useQuery } from '@tanstack/react-query'

import { regionsApi } from '../api'
import { regionsQueryKeys } from '../queryKeys'

const REGION_STALE_TIME = Number.POSITIVE_INFINITY

export function useProvinces() {
  return useQuery({
    queryKey: regionsQueryKeys.provinces(),
    queryFn: regionsApi.provinces,
    staleTime: REGION_STALE_TIME
  })
}

export function useRegencies(provinceCode: string) {
  return useQuery({
    queryKey: regionsQueryKeys.regencies(provinceCode),
    queryFn: () => regionsApi.regencies(provinceCode),
    enabled: Boolean(provinceCode),
    staleTime: REGION_STALE_TIME
  })
}

export function useDistricts(regencyCode: string) {
  return useQuery({
    queryKey: regionsQueryKeys.districts(regencyCode),
    queryFn: () => regionsApi.districts(regencyCode),
    enabled: Boolean(regencyCode),
    staleTime: REGION_STALE_TIME
  })
}
