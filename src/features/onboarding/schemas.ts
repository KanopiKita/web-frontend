import { z } from 'zod'

import type { AdopterAccountType, OnboardingFormValues, OnboardingRole } from './types'

export const roleStepSchema = z.object({
  role: z.enum(['ADOPTER', 'AREA_OWNER', 'SURVEYOR'], {
    required_error: 'Pilih salah satu peran.'
  })
})

const requiredText = (message: string) => z.string().trim().min(1, message)

export function basicInfoSchema(role: OnboardingRole, accountType: AdopterAccountType) {
  const base = z.object({
    fullName: requiredText('Nama lengkap wajib diisi'),
    phone: requiredText('Nomor telepon wajib diisi'),
    provinceCode: requiredText('Provinsi wajib dipilih'),
    regencyCode: requiredText('Kabupaten/kota wajib dipilih'),
    districtCode: requiredText('Kecamatan wajib dipilih')
  })

  if (role === 'ADOPTER' && accountType === 'CORPORATE') {
    return base.extend({
      companyName: requiredText('Nama perusahaan wajib diisi')
    })
  }

  if (role === 'AREA_OWNER') {
    return base.extend({
      organizationName: requiredText('Nama organisasi wajib diisi'),
      organizationType: requiredText('Jenis organisasi wajib diisi'),
      areaName: requiredText('Nama kawasan wajib diisi'),
      areaLocation: requiredText('Lokasi kawasan wajib diisi')
    })
  }

  if (role === 'SURVEYOR') {
    return base.extend({
      organizationName: requiredText('Organisasi pengelola wajib diisi'),
      experience: requiredText('Pengalaman singkat wajib diisi')
    })
  }

  return base
}

export const documentUrlSchema = z.string().trim().min(1, 'Tautan dokumen wajib diisi').url('Tautan dokumen tidak valid')

export function validateDocuments(
  requirements: { kind: string; label: string }[],
  values: Record<string, string>
) {
  const errors: Record<string, string> = {}

  requirements.forEach(requirement => {
    const result = documentUrlSchema.safeParse(values[requirement.kind] || '')

    if (!result.success) {
      errors[requirement.kind] = result.error.issues[0]?.message || `${requirement.label} wajib diisi`
    }
  })

  return errors
}

export function mapBasicInfoErrors(
  issues: z.ZodIssue[]
): Partial<Record<keyof OnboardingFormValues, string>> {
  const errors: Partial<Record<keyof OnboardingFormValues, string>> = {}

  issues.forEach(issue => {
    const field = issue.path[0] as keyof OnboardingFormValues

    if (field && !errors[field]) errors[field] = issue.message
  })

  return errors
}
