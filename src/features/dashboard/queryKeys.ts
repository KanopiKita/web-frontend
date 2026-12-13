export const dashboardQueryKeys = {
  all: ['dashboard'] as const,
  summary: (scope: string) => [...dashboardQueryKeys.all, 'summary', scope] as const,
  trees: (scope: string, role: string) => [...dashboardQueryKeys.all, 'trees', scope, role] as const
}
