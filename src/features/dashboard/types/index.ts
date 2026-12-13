export interface DashboardHealthCount {
  status: string
  count: number
}

export interface DashboardAggregates {
  totalAreas: number
  totalTrees: number
  adoptedTrees: number
  pendingReviews: number
  activeIncidents: number
  health: DashboardHealthCount[]
}

export interface DashboardTreeSpecies {
  localName?: string | null
  scientificName?: string | null
}

export interface DashboardTreeArea {
  name?: string | null
}

export interface DashboardTree {
  id: string
  treeCode?: string | null
  verificationStatus?: string | null
  createdAt?: string | null
  species?: DashboardTreeSpecies | null
  area?: DashboardTreeArea | null
}

export type DashboardReviewStatus =
  | 'PENDING_REVIEW'
  | 'NEEDS_INSPECTION'
  | 'ELIGIBLE_ADOPTION'
  | 'VERIFIED'
  | 'ADOPTED'
  | 'RESERVED'

export interface DashboardPendingReviewRow {
  id: string
  speciesLocal: string
  speciesLatin: string
  area: string
  surveyor: string
  date: string
  status: DashboardReviewStatus
  dbh: string
}

export type DashboardKpiKey = 'totalAreas' | 'totalTrees' | 'adoptedTrees' | 'pendingReviews'

export interface DashboardKpiDefinition {
  key: DashboardKpiKey
  title: string
  subtitle: string
  icon: string
  iconBg: string
  iconColor: string
}

export interface DashboardKpi extends DashboardKpiDefinition {
  value: number | string
}

export interface DashboardQuickAction {
  key: string
  label: string
  href: string
  icon: string
  color: string
}

export interface DashboardHealthItem {
  status: string
  count: number
  percent: number
  percentLabel: string
}

export interface DashboardReviewStatusMeta {
  label: string
  bgcolor: string
  color: string
}
