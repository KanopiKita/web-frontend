export const treeKeys = {
  all: ['tree-inventory'] as const,
  list: (scope: string) => ['tree-inventory', scope] as const,
  areas: (scope: string) => ['tree-areas', scope] as const,
  species: ['tree-species'] as const,
  templates: ['tree-templates'] as const
}
