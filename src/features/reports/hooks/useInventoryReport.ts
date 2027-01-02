'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'

import { reportsApi } from '../api'
import { INITIAL_INVENTORY_FILTERS } from '../lib'
import { reportsKeys } from '../queryKeys'
import type { InventoryFilters } from '../types'

export function useInventoryReport() {
  const [filters, applyFilters] = useState<InventoryFilters>(INITIAL_INVENTORY_FILTERS)
  const areas = useQuery({
    queryKey: reportsKeys.areas,
    queryFn: ({ signal }) => reportsApi.areas(signal)
  })
  const inventory = useQuery({
    queryKey: reportsKeys.inventory(filters),
    queryFn: ({ signal }) => reportsApi.inventory(filters, signal)
  })

  return { areas, inventory, applyFilters }
}
