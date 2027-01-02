import { getIndonesianErrorMessage } from '@/libs/errors/id'

export function getAccountSettingsErrorMessage(error: unknown, fallback: string): string {
  return getIndonesianErrorMessage(error, fallback)
}
