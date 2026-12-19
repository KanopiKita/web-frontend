export type MobileTunnelStatus = 'online' | 'offline'

export interface MobileTunnelInfo {
  status: MobileTunnelStatus
  url: string | null
  branch: string | null
  commit: string | null
  workflowRunUrl: string | null
  updatedAt: string | null
}

export interface MobileTunnelCardProps {
  info: MobileTunnelInfo | null
  isLoading?: boolean
}
