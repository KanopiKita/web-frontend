import { getIndonesianErrorMessage } from '@/libs/errors/id'

export function getOrganizationsErrorMessage(error: unknown, fallback: string): string {
  return getIndonesianErrorMessage(error, fallback)
}
