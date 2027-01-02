import { z } from 'zod'

import { isValidAreaTypePath } from './lib'
import type {
  AdopterAccountType,
  OnboardingFormValues,
  OnboardingRole
} from './types'

export const roleStepSchema = z.object({
  role: z.enum(['ADOPTER', 'AREA_OWNER', 'SURVEYOR'], {
    required_error: 'Pilih salah satu peran.'
  })
})

const requiredText = (message: string) => z.string().trim().min(1, message)

export function basicInfoSchema(role: OnboardingRole, accountType: AdopterAccountType) {
  const base = z.object({
    adopterKind: z.enum(['INDIVIDUAL', 'CORPORATE', 'SPONSOR']),
    fullName: requiredText('Nama lengkap wajib diisi'),
    phone: requiredText('Nomor telepon wajib diisi'),
    provinceCode: requiredText('Provinsi wajib dipilih'),
    regencyCode: requiredText('Kabupaten/kota wajib dipilih'),
    districtCode: requiredText('Kecamatan wajib dipilih')
  })

  if (role === 'ADOPTER' && accountType === 'CORPORATE') {
    return base.extend({
      companyName: requiredText('Nama perusahaan wajib diisi'),
      interestReason: requiredText('Alasan ketertarikan wajib diisi'),
      cooperationScheme: requiredText('Skema kerja sama wajib diisi')
    })
  }

  if (role === 'AREA_OWNER') {
    return base
      .extend({
        organizationName: requiredText('Nama organisasi wajib diisi'),
        organizationType: requiredText('Jenis organisasi wajib diisi'),
        areaName: requiredText('Nama kawasan wajib diisi'),
        areaLocation: requiredText('Lokasi kawasan wajib diisi'),
        areaCategory: z.enum(['KAWASAN_HUTAN', 'NON_KAWASAN_HUTAN'], {
          required_error: 'Kategori area wajib dipilih'
        }),
        areaSubcategory: requiredText('Sub-kategori area wajib dipilih'),
        areaType: requiredText('Jenis area wajib dipilih')
      })
      .superRefine((values, ctx) => {
        if (!isValidAreaTypePath(values.areaCategory, values.areaSubcategory, values.areaType)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['areaType'],
            message: 'Kombinasi kategori, sub-kategori, dan jenis area tidak valid'
          })
        }
      })
  }

  if (role === 'SURVEYOR') {
    return base.extend({
      organizationName: requiredText('Organisasi pengelola wajib diisi'),
      experience: requiredText('Pengalaman singkat wajib diisi'),
      surveyorActivityType: z.enum(['MITIGATION_ACTION', 'TREE_MONITORING'], {
        required_error: 'Jenis aktivitas surveyor wajib dipilih'
      })
    })
  }

  return base
}

export const documentUrlSchema = z.string().trim().min(1, 'Tautan dokumen wajib diisi').url('Tautan dokumen tidak valid')

export function validateDocuments(
  requirements: { kind: string; label: string; is_required?: boolean }[],
  values: Record<string, string>,
  uploadedKinds: string[] = []
) {
  const errors: Record<string, string> = {}

  requirements.forEach(requirement => {
    if (uploadedKinds.includes(requirement.kind)) return
    const raw = (values[requirement.kind] || '').trim()

    if (requirement.is_required === false && !raw) return

    const result = documentUrlSchema.safeParse(raw)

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
