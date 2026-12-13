import { apiClient } from '@/libs/api'

import type { ReconcilePaymentResult } from './types'

export const systemSettingsApi = {
  // Lightweight public endpoint used as a latency probe.
  checkHealth: () => apiClient.get<unknown>('/areas'),
  reconcilePayment: (orderNo: string) =>
    apiClient.post<ReconcilePaymentResult>(`/admin/orders/${encodeURIComponent(orderNo)}/reconcile`)
}
