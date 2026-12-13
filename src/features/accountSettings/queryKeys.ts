export const accountSettingsQueryKeys = {
  all: ['accountSettings'] as const,
  profile: () => [...accountSettingsQueryKeys.all, 'profile'] as const
}
