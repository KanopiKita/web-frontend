import type { InventoryFilters } from './types'

export const reportsKeys = {
  areas: ['reports', 'areas'] as const,
  inventory: (filters: InventoryFilters) => ['reports', 'inventory', filters] as const
}
