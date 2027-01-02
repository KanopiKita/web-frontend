export const incidentsQueryKeys = {
  all: ['incidents'] as const,
  list: () => [...incidentsQueryKeys.all, 'list'] as const,
  trees: () => [...incidentsQueryKeys.all, 'trees'] as const,
  detail: (id: string | null) => [...incidentsQueryKeys.all, 'detail', id] as const,
  evidence: (id: string | null) => [...incidentsQueryKeys.all, 'evidence', id] as const
}
