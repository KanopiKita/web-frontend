export interface RegionOption {
  code: string
  name: string
}

export interface RegionValue {
  provinceCode: string
  provinceName: string
  regencyCode: string
  regencyName: string
  districtCode: string
  districtName: string
}

export interface RegionErrors {
  province?: string
  regency?: string
  district?: string
}

export interface RegionFieldsetProps {
  value: RegionValue
  errors?: RegionErrors
  onChange: (value: RegionValue) => void
}
