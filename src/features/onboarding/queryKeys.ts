export const onboardingQueryKeys = {
  all: ['onboarding'] as const,
  mine: () => [...onboardingQueryKeys.all, 'mine'] as const,
  admin: () => [...onboardingQueryKeys.all, 'admin'] as const
}
