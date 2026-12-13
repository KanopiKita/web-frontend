export const certificateKeys = {
  all: ['certificates'] as const,
  list: () => [...certificateKeys.all, 'list'] as const
}
