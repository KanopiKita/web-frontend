import { getIndonesianErrorMessage } from '@/libs/errors/id'

export function getOnboardingErrorMessage(error: unknown, fallback: string): string {
  return getIndonesianErrorMessage(error, fallback)
}
