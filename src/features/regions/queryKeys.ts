export const regionsQueryKeys = {
  all: ['regions'] as const,
  provinces: () => [...regionsQueryKeys.all, 'provinces'] as const,
  regencies: (provinceCode: string) => [...regionsQueryKeys.all, 'regencies', provinceCode] as const,
  districts: (regencyCode: string) => [...regionsQueryKeys.all, 'districts', regencyCode] as const
}
