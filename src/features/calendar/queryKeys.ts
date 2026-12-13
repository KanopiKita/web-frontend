export const calendarQueryKeys = {
  all: ['calendar'] as const,
  assignments: () => [...calendarQueryKeys.all, 'assignments'] as const,
  areas: () => [...calendarQueryKeys.all, 'areas'] as const,
  users: () => [...calendarQueryKeys.all, 'users'] as const
}
