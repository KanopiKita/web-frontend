import type { InventoryFilters, InventoryRow } from './types'

export const INITIAL_INVENTORY_FILTERS: InventoryFilters = { area_id: '', start_date: '', end_date: '' }

export const INVENTORY_COLUMNS = [
  { key: 'area_name', label: 'Kawasan' },
  { key: 'area_ha', label: 'Luas (ha)' },
  { key: 'total_trees', label: 'Total pohon' },
  { key: 'measured_trees', label: 'Pohon terukur' },
  { key: 'measurements', label: 'Pengukuran' },
  { key: 'healthy_trees', label: 'Sehat' },
  { key: 'attention_trees', label: 'Perlu perhatian' },
  { key: 'unhealthy_trees', label: 'Tidak sehat' },
  { key: 'critical_trees', label: 'Kritis' },
  { key: 'unassessed_trees', label: 'Belum dinilai' },
  { key: 'carbon_est_kg', label: 'Estimasi karbon (kg)' },
  { key: 'adoptions', label: 'Adopsi' },
  { key: 'incidents', label: 'Insiden' }
] as const satisfies readonly { key: keyof InventoryRow; label: string }[]

export const INVENTORY_TOTALS = ['total_trees', 'measured_trees', 'measurements', 'adoptions', 'incidents'] as const
