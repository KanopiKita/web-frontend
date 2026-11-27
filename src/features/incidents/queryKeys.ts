export const incidentsQueryKeys = {
  all: ['incidents'] as const,
  list: () => [...incidentsQueryKeys.all, 'list'] as const,
  trees: () => [...incidentsQueryKeys.all, 'trees'] as const,
  surveyors: () => [...incidentsQueryKeys.all, 'surveyors'] as const
}
