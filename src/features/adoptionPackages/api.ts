import { apiClient } from '@/libs/api'

import type { AdoptionPackageDto, PackageInput } from './types'

export const adoptionPackagesApi = {
  list(): Promise<AdoptionPackageDto[]> {
    return apiClient.get<AdoptionPackageDto[]>('/admin/adoption-packages')
  },

  create(input: PackageInput): Promise<AdoptionPackageDto> {
    return apiClient.post<AdoptionPackageDto, PackageInput>('/admin/adoption-packages', input)
  },

  update(id: string, input: Partial<PackageInput>): Promise<AdoptionPackageDto> {
    return apiClient.patch<AdoptionPackageDto, Partial<PackageInput>>(
      `/admin/adoption-packages/${encodeURIComponent(id)}`,
      input
    )
  },

  remove(id: string): Promise<{ id: string; deleted: boolean; deactivated: boolean }> {
    return apiClient.delete<{ id: string; deleted: boolean; deactivated: boolean }>(
      `/admin/adoption-packages/${encodeURIComponent(id)}`
    )
  },

  reorder(items: Array<{ id: string; sort_order: number }>): Promise<AdoptionPackageDto[]> {
    return apiClient.patch<AdoptionPackageDto[], { items: typeof items }>(
      '/admin/adoption-packages/reorder',
      { items }
    )
  }
}
