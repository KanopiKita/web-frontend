import { apiClient } from '@/libs/api'

import type { RegionOption } from './types'

export const regionsApi = {
  provinces(): Promise<RegionOption[]> {
    return apiClient.get<RegionOption[]>('/regions/provinces')
  },

  regencies(provinceCode: string): Promise<RegionOption[]> {
    return apiClient.get<RegionOption[]>('/regions/regencies', {
      params: { province_code: provinceCode }
    })
  },

  districts(regencyCode: string): Promise<RegionOption[]> {
    return apiClient.get<RegionOption[]>('/regions/districts', {
      params: { regency_code: regencyCode }
    })
  }
}
