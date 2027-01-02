import { getIndonesianErrorMessage } from '@/libs/errors/id'

export function getIncidentsErrorMessage(error: unknown, fallback: string): string {
  return getIndonesianErrorMessage(error, fallback)
}
