'use client'

import { useEffect, useMemo, useState } from 'react'
import { useMutation } from '@tanstack/react-query'

import { downloadCsv } from '@/utils/csv'
import { auditLogApi } from '../api'

import {
  AUDIT_CSV_COLUMNS,
  AUDIT_CSV_FILENAME,
  DEFAULT_AUDIT_FILTERS,
  toAuditEventRow
} from '../lib'
import type { AuditFilters, AuditLogPageController } from '../types'
import { useAuditLog } from './useAuditLog'

const LOAD_ERROR_FALLBACK = 'Gagal memuat audit.'

export function useAuditLogPage(): AuditLogPageController {
  const [filters, setFilters] = useState<AuditFilters>(DEFAULT_AUDIT_FILTERS)
  const [page, setPage] = useState(0)
  const [rowsPerPage, setSize] = useState(25)
  const query = useAuditLog(filters, page + 1, rowsPerPage)
  const lastPage = Math.max(0, Math.ceil((query.data?.meta.total ?? 0) / rowsPerPage) - 1)
  useEffect(() => {
    if (query.isSuccess && page > lastPage) setPage(lastPage)
  }, [query.isSuccess, page, lastPage])
  const exportMutation = useMutation({
    mutationFn: auditLogApi.exportRows,
    onSuccess: rows => downloadCsv(AUDIT_CSV_FILENAME, rows.map(toAuditEventRow), AUDIT_CSV_COLUMNS)
  })

  const events = useMemo(() => (query.data?.data ?? []).map(toAuditEventRow), [query.data])

  const error = query.error
    ? query.error instanceof Error
      ? query.error.message
      : LOAD_ERROR_FALLBACK
    : null

  return {
    events,
    loading: query.isPending,
    error,
    exportError: exportMutation.error?.message ?? null,
    exporting: exportMutation.isPending,
    total: query.data?.meta.total ?? 0,
    page,
    rowsPerPage,
    setPage,
    setRowsPerPage: size => {
      setPage(0)
      setSize(size)
    },
    applyFilters: next => {
      setPage(0)
      setFilters(next)
      exportMutation.reset()
    },
    exportCsv: () => exportMutation.mutate(filters)
  }
}
