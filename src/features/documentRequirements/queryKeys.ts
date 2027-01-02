export const documentRequirementKeys = {
  all: ['document-requirements'] as const,
  list: () => [...documentRequirementKeys.all, 'list'] as const
}
