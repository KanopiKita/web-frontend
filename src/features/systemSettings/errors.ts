import { getIndonesianErrorMessage } from '@/libs/errors/id'

export function systemSettingsError(error: unknown, fallback: string): string {
  return getIndonesianErrorMessage(error, fallback)
}
