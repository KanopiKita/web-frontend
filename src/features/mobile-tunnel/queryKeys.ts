export const mobileTunnelQueryKeys = {
  all: ['mobile-tunnel'] as const,
  current: () => [...mobileTunnelQueryKeys.all, 'current'] as const
}
