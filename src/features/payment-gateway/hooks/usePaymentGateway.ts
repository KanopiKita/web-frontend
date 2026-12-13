'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { paymentGatewayApi } from '../api'
import { paymentGatewayKeys } from '../queryKeys'
import { downloadGatewayDocument, readGatewayDocument } from '../lib'

export function usePaymentGateway() {
  const client = useQueryClient()
  const config = useQuery({ queryKey: paymentGatewayKeys.config, queryFn: paymentGatewayApi.config })
  const documents = useQuery({ queryKey: paymentGatewayKeys.documents, queryFn: paymentGatewayApi.documents })
  const save = useMutation({
    mutationFn: paymentGatewayApi.save,
    onSuccess: () => client.invalidateQueries({ queryKey: paymentGatewayKeys.config })
  })
  const upload = useMutation({
    mutationFn: async (file: File) => paymentGatewayApi.upload(await readGatewayDocument(file)),
    onSuccess: () => client.invalidateQueries({ queryKey: paymentGatewayKeys.documents })
  })
  const remove = useMutation({
    mutationFn: paymentGatewayApi.remove,
    onSuccess: () => client.invalidateQueries({ queryKey: paymentGatewayKeys.documents })
  })
  const download = useMutation({ mutationFn: paymentGatewayApi.download, onSuccess: downloadGatewayDocument })

  return { config, documents, save, upload, remove, download }
}

export function useDuitkuCheckout(orderNo: string) {
  return useMutation({ mutationFn: (paymentMethod: string) => paymentGatewayApi.checkout(orderNo, paymentMethod) })
}

export function usePaymentMethods(orderNo: string, enabled: boolean) {
  return useQuery({
    queryKey: ['payment-gateway', 'methods', orderNo],
    queryFn: () => paymentGatewayApi.methods(orderNo),
    enabled,
    retry: false
  })
}
