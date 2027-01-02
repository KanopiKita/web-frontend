import { getIndonesianErrorMessage } from '@/libs/errors/id'

export function getUsersErrorMessage(error: unknown, fallback: string): string {
  return getIndonesianErrorMessage(error, fallback)
}
