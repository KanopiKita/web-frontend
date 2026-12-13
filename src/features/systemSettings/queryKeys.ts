export const systemSettingsKeys = {
  all: ['system-settings'] as const,
  health: () => [...systemSettingsKeys.all, 'health'] as const
}
