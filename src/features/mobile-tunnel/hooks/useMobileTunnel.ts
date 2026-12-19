import { useQuery } from '@tanstack/react-query'

import { getMobileTunnel } from '../api'
import { mobileTunnelQueryKeys } from '../queryKeys'

export function useMobileTunnel() {
  return useQuery({
    queryKey: mobileTunnelQueryKeys.current(),
    queryFn: ({ signal }) => getMobileTunnel(signal),
    retry: false,
    staleTime: 60_000,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true
  })
}
