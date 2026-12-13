import type { z } from 'zod'
import type { gatewaySchema } from '../schemas'

export type GatewayFormValues = z.infer<typeof gatewaySchema>
export type GatewayConfig = Omit<GatewayFormValues, 'apiKey'> & { hasApiKey: boolean; updatedAt: string }
export type GatewayDocument = { id: string; name: string; mime: string; size: number; createdAt: string }
export type DocumentUpload = { name: string; mime: string; base64: string }
export type DocumentDownload = { name: string; mime: string; base64: string }
export type DuitkuPayment = {
  provider: string
  reference: string
  paymentUrl: string
  paymentMethod: string
  vaNumber: string | null
  qrString: string | null
}
export type DuitkuCheckoutProps = { orderNo: string }
export type PaymentMethod = { paymentMethod: string; paymentName: string; totalFee: string }
export type CheckoutFormValues = { paymentMethod: string }
