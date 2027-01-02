import type { MultiPolygon, Polygon, FeatureCollection, Feature } from 'geojson'
import type MapboxDraw from '@mapbox/mapbox-gl-draw'
import type { TreeRecord } from '@/features/trees'

export type AreaGeometry = Polygon | MultiPolygon
export interface AreaDocument {
  id: string
  name: string
  mime: string
  size: number
  createdAt: string
}
export interface Area {
  id: string
  name: string
  description: string | null
  ownerOrgId?: string
  organization?: { id: string; name: string }
  legalStatus: string
  publicationStatus: 'UNPUBLISHED' | 'PUBLISHED'
  adoptionPrice?: string | number | null
  adoptionStatus?: 'UNAVAILABLE' | 'ELIGIBLE' | 'RESERVED' | 'ADOPTED'
  legalDocUrls?: string[]
  documents?: AreaDocument[]
  boundaries_geojson: AreaGeometry | null
  hectares: number | null
  _count: { trees: number }
}
export interface Organization {
  id: string
  name: string
}
export interface AreaSession {
  id: string
  active_role: string | null
  active_org_id: string | null
  capabilities: string[]
}
export interface AreaDocumentInput {
  name: string
  mime: 'application/pdf' | 'image/jpeg' | 'image/png'
  base64: string
}
export interface AreaInput {
  name: string
  description: string
  org_id?: string
  sk_document?: AreaDocumentInput
}
export interface AreaFormValues {
  name: string
  description: string
  org_id: string
}
export interface AreaUpdate {
  id: string
  input: Partial<AreaInput> & { boundaries_geojson?: AreaGeometry | null; legal_status?: string }
}
export interface ImportLayer {
  name: string
  geometry: MultiPolygon
}
export interface AreaZone {
  id: string
  areaId?: string
  parentZoneId?: string | null
  name: string
  description?: string | null
  adoptionPrice?: string | number | null
  publicationStatus?: 'UNPUBLISHED' | 'PUBLISHED'
  adoptionStatus?: 'UNAVAILABLE' | 'ELIGIBLE' | 'RESERVED' | 'ADOPTED'
  luas_ha?: number
  tree_count?: number
  geojson_polygon: Polygon | null
  createdAt?: string
  updatedAt?: string
}

export interface AreaZoneInput {
  name?: string
  description?: string | null
  parent_zone_id?: string | null
  adoption_price?: number | null
  publication_status?: 'UNPUBLISHED' | 'PUBLISHED'
  is_sellable?: boolean
  geojson_polygon?: Polygon | MultiPolygon
}
export interface AreaMapProps {
  areas: Area[]
  selectedId: string | null
  editing: boolean
  disabled: boolean
  draft: AreaGeometry | null
  onSelect: (id: string) => void
  onChange: (geometry: MultiPolygon | null) => void
  onDrawingChange: (drawing: boolean) => void
  onError: (message: string) => void
  onImport: () => void
  onSave: () => void
  onCancel: () => void
  trees: TreeRecord[]
  placingTree: boolean
  canRegisterTree: boolean
  onRegisterTree: () => void
  onCancelTree: () => void
  onPickTree: (latitude: number, longitude: number) => void
  onEditTree: (id: string) => void
  zones?: AreaZone[]
  height?: number | string
  onStartAreaEdit?: () => void
  onCreateSubArea?: () => void
  subAreaDrawing?: boolean
  subAreaName?: string
  subAreaDraft?: AreaGeometry | null
  subAreaError?: string | null
  subAreaSaving?: boolean
  onSubAreaChange?: (geometry: AreaGeometry | null) => void
  onSaveSubArea?: () => void
  onCancelSubArea?: () => void
  focusGeometry?: AreaGeometry | null
}
export interface AreaFormProps {
  open: boolean
  area: Area | null
  platform: boolean
  organizations: Organization[]
  organizationsLoading: boolean
  organizationsError: string | null
  pending: boolean
  error: string | null
  onClose: () => void
  onSave: (values: AreaFormValues, file: File | null) => Promise<void>
}
export type BoundaryCollection = FeatureCollection<Polygon>
export type BoundaryFeature = Feature<Polygon>
export interface DrawingPolygonState {
  polygon: MapboxDraw.DrawPolygon
  currentVertexPosition: number
}

export interface AreaProfile {
  area_id: string
  area_status: string | null
  rka_certificate_no: string | null
  rka_document_status: 'NATIONAL' | 'INTERNATIONAL' | 'UNREGISTERED' | null
  mitigation_start_date: string | null
  water_tank_count: number | null
  water_tank_capacity_m3: number | null
  water_facilities: string | null
  maintenance_frequency: 'ONCE_PER_YEAR' | 'TWICE_PER_YEAR' | 'MORE_THAN_TWICE' | null
  local_community_count: number | null
  fire_extinguishers: boolean
  conventional_firebreak: boolean
  fire_prevention_tech: boolean
  notes: string | null
  created_at: string
  updated_at: string
}

export interface AreaThreatSummary {
  total_trees: number
  native_trees: number
  red_list_trees: number
  red_list_percent: number | null
  credit_tier: string | null
  conservation_score: number | null
  iucn_breakdown: Record<string, number>
}

export interface AreaMonitoringSummary {
  total_trees: number
  measured_trees: number
  trees_with_photo: number
  average_height_m: number | null
  average_dbh_cm: number | null
  health: Record<string, number>
  lifecycle: Record<string, number>
  adoption: Record<string, number>
}

export interface AreaContributionAdopter {
  id: string
  name: string
  email: string
  total_amount: number
  orders: number
}

export interface AreaContributionSponsor {
  id: string
  name: string
  total_amount: number
  orders: number
}

export interface AreaContributions {
  total_amount: number
  adopter_count: number
  sponsor_count: number
  adopters: AreaContributionAdopter[]
  sponsors: AreaContributionSponsor[]
}

export interface AreaCarbonStratum {
  id: string
  area_id: string
  code: string
  name: string | null
  stratum_area_ha: number | null
  sample_plot_area_ha: number | null
  population_n: number | null
  sample_n: number | null
  t_student: number | null
  mean_carbon_stock: number | null
  standard_deviation: number | null
  standard_error: number | null
  ci95_mean: number | null
  total_carbon_stock: number | null
  ci95_total: number | null
  sampling_error_pct: number | null
  cv_ton: number | null
  ton_c: number | null
  ton_c_ha: number | null
  ton_co2eq_ha: number | null
  created_at: string
  updated_at: string
}

export interface AreaCarbonSummary {
  strata: AreaCarbonStratum[]
  totals: {
    total_area_ha: number
    total_ton_c: number
    total_ton_co2eq: number
    weighted_ton_c_ha: number | null
  }
}

export interface MeasurementHistoryProps {
  areaId: string
  trees: { id: string; treeCode: string }[]
}

export interface AreaMeasurement {
  id: string
  area_id: string
  tree_id: string
  submission_id: string | null
  measured_at: string
  height_m: number | null
  dbh_cm: number | null
  health_status: string | null
  fertilized: boolean
  watered: boolean
  photo_url: string | null
  evidence_ids?: string[]
  submitted_by?: string | null
  previous?: { height_m: number | null; dbh_cm: number | null; health_status: string | null } | null
  notes: string | null
  created_at: string
  tree?: {
    id: string
    tree_code: string
    local_name: string
    scientific_name: string
  }
}

export interface AreaOverview {
  area: {
    id: string
    name: string
    description: string | null
    area_category: string | null
    area_subcategory: string | null
    area_type: string | null
    legal_status: string
    publication_status: string
  }
  profile: AreaProfile
  threat: AreaThreatSummary
  monitoring: AreaMonitoringSummary
  contributions: AreaContributions
}

export interface AreaProfileFormValues {
  area_status: string
  rka_certificate_no: string
  rka_document_status: '' | 'NATIONAL' | 'INTERNATIONAL' | 'UNREGISTERED'
  mitigation_start_date: string
  water_tank_count: string
  water_tank_capacity_m3: string
  water_facilities: string
  maintenance_frequency: '' | 'ONCE_PER_YEAR' | 'TWICE_PER_YEAR' | 'MORE_THAN_TWICE'
  local_community_count: string
  fire_extinguishers: boolean
  conventional_firebreak: boolean
  fire_prevention_tech: boolean
  notes: string
}

export interface CarbonStratumFormValues {
  code: string
  name: string
  stratum_area_ha: string
  sample_plot_area_ha: string
  population_n: string
  sample_n: string
  t_student: string
  mean_carbon_stock: string
  standard_deviation: string
  standard_error: string
  ci95_mean: string
  total_carbon_stock: string
  ci95_total: string
  sampling_error_pct: string
  cv_ton: string
  ton_c: string
  ton_c_ha: string
  ton_co2eq_ha: string
}

export interface MeasurementFormValues {
  tree_id: string
  measured_at: string
  height_m: string
  dbh_cm: string
  health_status: '' | 'UNASSESSED' | 'HEALTHY' | 'ATTENTION' | 'UNHEALTHY' | 'CRITICAL'
  fertilized: boolean
  watered: boolean
  photo_url: string
  notes: string
}


export interface AreaCatalogItem {
  id: string
  type: 'AREA' | 'SUB_AREA'
  name: string
  description: string | null
  area_id: string
  area_name: string
  parent_zone_id: string | null
  adoption_price: number
  adoption_status: string
  geojson_polygon: Polygon | MultiPolygon | null
  luas_ha: number
  tree_count: number
}
