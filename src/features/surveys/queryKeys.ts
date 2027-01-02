export const surveysQueryKeys = {
  all: ['surveys'] as const,
  reviewQueue: () => [...surveysQueryKeys.all, 'review-queue'] as const,
  detail: (id: string) => [...surveysQueryKeys.all, 'detail', id] as const,
  trees: () => [...surveysQueryKeys.all, 'trees'] as const,
  incidents: () => [...surveysQueryKeys.all, 'incidents'] as const
}
