import { getIndonesianErrorMessage } from '@/libs/errors/id'

export function getSurveysErrorMessage(error: unknown, fallback: string): string {
  return getIndonesianErrorMessage(error, fallback)
}
