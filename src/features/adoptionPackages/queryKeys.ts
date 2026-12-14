export const packageKeys = {
  all: ['adoption-packages'] as const,
  list: () => [...packageKeys.all, 'list'] as const
}
