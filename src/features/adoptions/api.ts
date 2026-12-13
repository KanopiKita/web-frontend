import { apiClient } from '@/libs/api'

import type {
  AdoptionOrderCreated,
  AdoptionOrderDto,
  AdoptionPackageDto,
  AdoptionTreeDto,
  CreateAdoptionOrderInput,
  ReconcileOrderResult
} from './types'

export const adoptionsApi = {
  packages: () => apiClient.get<AdoptionPackageDto[]>('/adoption-packages'),

  trees: () => apiClient.get<AdoptionTreeDto[]>('/trees'),

  orders: () => apiClient.get<AdoptionOrderDto[]>('/orders'),

  createOrder: (input: CreateAdoptionOrderInput) =>
    apiClient.post<AdoptionOrderCreated, CreateAdoptionOrderInput>('/adoption-orders', input),

  reconcile: (orderNo: string) =>
    apiClient.post<ReconcileOrderResult>(`/admin/orders/${encodeURIComponent(orderNo)}/reconcile`)
}
