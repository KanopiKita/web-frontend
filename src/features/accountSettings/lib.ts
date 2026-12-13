import type { AccountProfile, DemoAccount, ProfileFormValues, ProfileUpdateInput } from './types'

/**
 * Seeded demo accounts used by the optional multi-role session switcher.
 * Only shown when NEXT_PUBLIC_ENABLE_DEMO_ROLE_SWITCH is enabled.
 */
export const DEMO_ACCOUNTS: DemoAccount[] = [
  { role: 'SUPERADMIN', label: 'Super Admin Platform', email: 'admin@kanopikita.id' },
  { role: 'AREA_OWNER', label: 'Area Owner (Muara Gembong)', email: 'owner@kanopikita.id' },
  { role: 'SURVEYOR', label: 'Surveyor Lapangan', email: 'surveyor@kanopikita.id' },
  { role: 'ADOPTER', label: 'Adopter Publik', email: 'adopter@kanopikita.id' }
]

export function isDemoRoleSwitchEnabled(): boolean {
  return process.env.NEXT_PUBLIC_ENABLE_DEMO_ROLE_SWITCH === 'true'
}

export function toProfileFormValues(profile?: AccountProfile): ProfileFormValues {
  return {
    name: profile?.name ?? '',
    phone: profile?.phone ?? ''
  }
}

export function toProfileUpdateInput(values: ProfileFormValues): ProfileUpdateInput {
  const phone = values.phone.trim()

  return {
    name: values.name.trim(),
    phone: phone || null
  }
}

export function getRoleLabel(profile: AccountProfile): string | null {
  const role = profile.role || profile.active_role

  return role ? `ROLE: ${role}` : null
}

export function getOrganizationLabel(profile: AccountProfile): string | null {
  if (!profile.org_id) return null

  return `ORG ID: ${profile.org_id.substring(0, 13)}...`
}
