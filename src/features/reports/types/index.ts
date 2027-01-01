export interface InventoryFilters {
  area_id: string
  start_date: string
  end_date: string
}

export interface ReportArea {
  id: string
  name: string
}

export interface InventoryRow {
  area_id: string
  area_name: string
  area_ha: number | null
  total_trees: number
  measured_trees: number
  measurements: number
  healthy_trees: number
  attention_trees: number
  unhealthy_trees: number
  critical_trees: number
  unassessed_trees: number
  carbon_est_kg: number | null
  adoptions: number
  incidents: number
}
