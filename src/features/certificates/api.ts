import { apiClient } from '@/libs/api'

import type { CertificateDto, CertificateVerificationDto } from './types'

export const certificatesApi = {
  list(): Promise<CertificateDto[]> {
    return apiClient.get<CertificateDto[]>('/certificates')
  },

  verify(token: string): Promise<CertificateVerificationDto> {
    return apiClient.get<CertificateVerificationDto>(`/certificates/verify/${encodeURIComponent(token)}`)
  }
}
