export const areaKeys = {
  list: (scope: string) => ['areas', scope] as const,
  organizations: ['areas', 'organizations'] as const
}

export const areaDetailKeys = {
  all: (id: string) => ['areas', 'detail', id] as const,
  overview: (id: string) => ['areas', 'detail', id, 'overview'] as const,
  profile: (id: string) => ['areas', 'detail', id, 'profile'] as const,
  contributions: (id: string) => ['areas', 'detail', id, 'contributions'] as const,
  monitoring: (id: string) => ['areas', 'detail', id, 'monitoring'] as const,
  carbon: (id: string) => ['areas', 'detail', id, 'carbon'] as const,
  measurements: (id: string, treeId: string, page: number) => ['areas', 'detail', id, 'measurements', treeId, page] as const
}
