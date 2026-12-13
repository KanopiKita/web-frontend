import { apiClient } from '@/libs/api'
import type {
  DocumentDownload,
  DocumentUpload,
  DuitkuPayment,
  GatewayConfig,
  GatewayDocument,
  GatewayFormValues,
  PaymentMethod
} from './types'

const endpoint = '/admin/payment-gateway'

export const paymentGatewayApi = {
  config: () => apiClient.get<GatewayConfig | null>(endpoint),
  save: ({ apiKey, ...values }: GatewayFormValues) =>
    apiClient.patch<GatewayConfig>(endpoint, { ...values, ...(apiKey ? { apiKey } : {}) }),
  documents: () => apiClient.get<GatewayDocument[]>(`${endpoint}/documents`),
  upload: (input: DocumentUpload) => apiClient.post<GatewayDocument>(`${endpoint}/documents`, input),
  download: (id: string) => apiClient.get<DocumentDownload>(`${endpoint}/documents/${encodeURIComponent(id)}`),
  remove: (id: string) => apiClient.delete<{ deleted: boolean }>(`${endpoint}/documents/${encodeURIComponent(id)}`),
  checkout: (orderNo: string, paymentMethod: string) =>
    apiClient.post<DuitkuPayment>(`/orders/${encodeURIComponent(orderNo)}/payment`, { paymentMethod }),
  methods: (orderNo: string) => apiClient.get<PaymentMethod[]>(`/orders/${encodeURIComponent(orderNo)}/payment-methods`)
}
