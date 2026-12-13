export const formTemplateKeys = {
  all: ['formTemplates'] as const,
  list: () => [...formTemplateKeys.all, 'list'] as const
}
