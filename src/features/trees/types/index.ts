import type { Polygon, MultiPolygon } from 'geojson'

export interface TreeRecord {
  id: string
  treeCode: string
  barcodeUid: string | null
  areaId: string
  speciesId: string
  area: { id: string; name: string }
  species: { id: string; localName: string; scientificName: string }
  healthStatus: string
  verificationStatus: string
  publicationStatus: string
  adoptionStatus: string
  latitude: number | null
  longitude: number | null
  adoption_price: number | null
  photo_url: string | null
  photoName?: string | null
  dbh_cm: number | null
  height_m: number | null
  createdAt: string
}
export interface TreeArea {
  id: string
  name: string
  boundaries_geojson: Polygon | MultiPolygon | null
  legalStatus: string
}
export interface TreeSpecies {
  id: string
  localName: string
  scientificName: string
}
export interface TreeSession {
  id: string
  active_role: string | null
  active_org_id: string | null
  capabilities: string[]
}
export interface TreeImageInput {
  name: string
  mime: 'image/jpeg' | 'image/png'
  base64: string
}
export interface TreeInput {
  client_uuid: string
  area_id: string
  species_id: string
  barcode_uid?: string
  lat: number
  lon: number
  coordinate_source: 'MAP'
  accuracy_m?: number
  initial_health: 'UNASSESSED' | 'HEALTHY' | 'ATTENTION' | 'UNHEALTHY' | 'CRITICAL'
  adoption_price: number | null
  photo?: TreeImageInput
}
export interface TreeEditInput {
  species_id?: string
  barcode_uid?: string | null
  lat?: number
  lon?: number
  initial_health?: TreeInput['initial_health']
  adoption_price?: number | null
  photo?: TreeImageInput | null
}
export interface TreeFormValues {
  areaId: string
  speciesId: string
  barcode: string
  latitude: string
  longitude: string
  health: TreeInput['initial_health']
  price: string
  accuracy: string
}
export interface TreeFormDialogProps {
  open: boolean
  onClose: () => void
  onSaved?: () => void
  initialAreaId?: string
  initialCoordinates?: { latitude: number; longitude: number } | null
  tree?: TreeRecord | null
}
export interface TreeLocationMapProps {
  speciesId: string
  area: TreeArea | null
  latitude: number | null
  longitude: number | null
  trees: TreeRecord[]
  excludedId?: string
  disabled: boolean
  onPick: (latitude: number, longitude: number) => void
  points?: Array<{ latitude: number; longitude: number }>
  onPickPoint?: (latitude: number, longitude: number) => void
}

export interface TreeTemplate {
  id: string
  name: string
  org_id: string | null
  area_id: string | null
  zone_id: string | null
  species_id: string
  initial_health: TreeInput['initial_health']
  adoption_price: number | null
  photo_url: string | null
  photo_name: string | null
  usage_count: number
  is_active: boolean
  species?: TreeSpecies
  area?: { id: string; name: string } | null
  zone?: { id: string; name: string } | null
  created_at: string
  updated_at: string
}

export interface TreeTemplateInput {
  name: string
  species_id: string
  area_id?: string | null
  zone_id?: string | null
  source_tree_id?: string | null
  initial_health?: TreeInput['initial_health']
  adoption_price?: number | null
}

export interface TreeBulkPoint {
  client_uuid: string
  lat: number
  lon: number
}

export interface TreeBulkInput {
  assignment_id?: string
  area_id: string
  zone_id?: string
  species_id: string
  initial_health: TreeInput['initial_health']
  adoption_price: number | null
  photo?: TreeImageInput
  template_id?: string
  save_template?: { name: string }
  points: TreeBulkPoint[]
}

export interface TreeBulkResult {
  created: Array<{
    index: number
    tree_id: string
    tree_code: string
    latitude: number
    longitude: number
  }>
}

export interface TreeCreateFormValues {
  mode: 'SINGLE' | 'BULK'
  areaId: string
  speciesId: string
  barcode: string
  latitude: string
  longitude: string
  health: TreeInput['initial_health']
  price: string
  accuracy: string
  quantity: number
  templateId: string
  saveTemplate: boolean
  templateName: string
}
