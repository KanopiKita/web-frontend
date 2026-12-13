import { z } from 'zod'

import { MAPBOX_STYLE_VALUES } from './lib'

export const mapCredentialsSchema = z.object({
  mapboxToken: z.string().trim().max(512, 'Token Mapbox terlalu panjang'),
  defaultMapStyle: z.enum(MAPBOX_STYLE_VALUES)
})

export const manualPaymentSchema = z.object({
  orderNo: z.string().trim().min(1, 'Nomor order wajib diisi').max(100, 'Nomor order terlalu panjang')
})
