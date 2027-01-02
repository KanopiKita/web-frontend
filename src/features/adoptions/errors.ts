import { getIndonesianErrorMessage } from '@/libs/errors/id'

export function adoptionError(error: unknown, fallback: string): string {
  return getIndonesianErrorMessage(error, fallback)
}
