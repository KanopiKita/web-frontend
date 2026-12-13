export const speciesKeys = {
  all: ['species'] as const,
  list: () => [...speciesKeys.all, 'list'] as const
}
