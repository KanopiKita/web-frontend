export const evidenceKeys = {
  all: ['evidence'] as const,
  list: () => [...evidenceKeys.all, 'list'] as const,
  areas: () => [...evidenceKeys.all, 'areas'] as const,
  url: (id: string) => [...evidenceKeys.all, 'url', id] as const
}
