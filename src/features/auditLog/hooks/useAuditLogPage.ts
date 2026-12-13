'use client'

import { useMemo, useState } from 'react'

import { downloadCsv } from '@/utils/csv'

import {
  AUDIT_CSV_COLUMNS,
  AUDIT_CSV_FILENAME,
  filterAuditEvents,
  toAuditEventRow
} from '../lib'
import type { AuditLogPageController, AuditModuleFilter } from '../types'
import { useAuditLog } from './useAuditLog'

const LOAD_ERROR_FALLBACK = 'Gagal memuat audit.'

export function useAuditLogPage(): AuditLogPageController {
  const query = useAuditLog()
  const [moduleFilter, setModuleFilter] = useState<AuditModuleFilter>('ALL')

  const events = useMemo(() => (query.data ?? []).map(toAuditEventRow), [query.data])
  const filteredEvents = useMemo(
    () => filterAuditEvents(events, moduleFilter),
    [events, moduleFilter]
  )

  const error = query.error
    ? query.error instanceof Error
      ? query.error.message
      : LOAD_ERROR_FALLBACK
    : null

  const exportCsv = () => {
    downloadCsv(AUDIT_CSV_FILENAME, filteredEvents, AUDIT_CSV_COLUMNS)
  }

  return {
    events,
    filteredEvents,
    loading: query.isPending,
    error,
    moduleFilter,
    setModuleFilter,
    exportCsv
  }
}
