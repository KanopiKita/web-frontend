import { getIndonesianErrorMessage } from '@/libs/errors/id'

export function getDashboardErrorMessage(error: unknown, fallback: string): string {
  return getIndonesianErrorMessage(error, fallback)
}
