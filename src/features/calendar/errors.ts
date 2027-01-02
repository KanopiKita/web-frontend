import { getIndonesianErrorMessage } from '@/libs/errors/id'

export function calendarError(error: unknown, fallback: string): string {
  return getIndonesianErrorMessage(error, fallback)
}
