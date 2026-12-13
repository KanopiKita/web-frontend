import type { SpeciesDto, SpeciesFormValues } from './types'

export const IUCN_BADGE: Record<string, { label: string; bg: string; color: string }> = {
  LC: { label: 'LC — Least Concern (Risiko Rendah)', bg: '#E7F3EC', color: '#21865B' },
  NT: { label: 'NT — Near Threatened (Hampir Terancam)', bg: '#E8F2FA', color: '#3478C0' },
  VU: { label: 'VU — Vulnerable (Rentan)', bg: '#FEF6E6', color: '#D99A25' },
  EN: { label: 'EN — Endangered (Terancam Punah)', bg: '#FDECEC', color: '#D94B4B' },
  CR: { label: 'CR — Critically Endangered (Kritis)', bg: '#FDECEC', color: '#B83838' }
}

export const EMPTY_SPECIES_FORM: SpeciesFormValues = {
  localName: '',
  scientificName: '',
  family: '',
  native: true,
  iucnStatus: 'LC'
}

const IUCN_VALUES = ['LC', 'NT', 'VU', 'EN', 'CR'] as const

export function speciesToForm(species: SpeciesDto): SpeciesFormValues {
  const iucnStatus = IUCN_VALUES.includes(
    species.iucnStatus as (typeof IUCN_VALUES)[number]
  )
    ? (species.iucnStatus as SpeciesFormValues['iucnStatus'])
    : 'LC'

  return {
    localName: species.localName,
    scientificName: species.scientificName,
    family: species.family ?? '',
    native: species.native,
    iucnStatus
  }
}

export function filterSpecies(
  species: SpeciesDto[],
  search: string,
  nativeFilter: 'ALL' | 'NATIVE' | 'NON_NATIVE',
  iucnFilter: string
) {
  const term = search.trim().toLowerCase()

  return species.filter(item => {
    const matchesSearch =
      !term ||
      item.localName.toLowerCase().includes(term) ||
      item.scientificName.toLowerCase().includes(term) ||
      (item.family ?? '').toLowerCase().includes(term)
    const matchesNative =
      nativeFilter === 'ALL' || (nativeFilter === 'NATIVE' ? item.native : !item.native)
    const matchesIucn = iucnFilter === 'ALL' || (item.iucnStatus || 'LC') === iucnFilter

    return matchesSearch && matchesNative && matchesIucn
  })
}
