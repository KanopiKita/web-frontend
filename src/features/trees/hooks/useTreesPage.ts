'use client'

import { useMemo, useState } from 'react'
import { getCoreRowModel, getFilteredRowModel, useLegacyTable } from '@tanstack/react-table/legacy'
import { useTreeWorkspace } from './useTrees'
import { csvTrees } from '../lib'
import { treeError } from '../errors'

export function useTreesPage() {
  const workspace = useTreeWorkspace()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('ALL')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<{ severity: 'success' | 'error'; message: string } | null>(null)
  const trees = useMemo(() => workspace.trees.data ?? [], [workspace.trees.data])
  const selected = trees.find(tree => tree.id === selectedId) ?? null
  const table = useLegacyTable({
    data: trees,
    columns: [
      {
        id: 'search',
        accessorFn: tree =>
          `${tree.treeCode} ${tree.species.localName} ${tree.species.scientificName} ${tree.area.name}`
      },
      {
        id: 'status',
        accessorFn: tree => `${tree.adoptionStatus} ${tree.verificationStatus}`,
        filterFn: 'includesString',
        enableGlobalFilter: false
      }
    ],
    state: { globalFilter: search, columnFilters: status === 'ALL' ? [] : [{ id: 'status', value: status }] },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel()
  })
  const run = async (operation: () => Promise<unknown>, message: string) => {
    setFeedback(null)
    try {
      await operation()
      setFeedback({ severity: 'success', message })
      return true
    } catch (error) {
      setFeedback({ severity: 'error', message: treeError(error) })
      return false
    }
  }
  const exportCsv = () => {
    const url = URL.createObjectURL(
      new Blob([csvTrees(table.getRowModel().rows.map(row => row.original))], { type: 'text/csv;charset=utf-8' })
    )
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'inventaris-pohon.csv'
    anchor.click()
    URL.revokeObjectURL(url)
  }
  const deleteTree = async () => {
    if (!deleteId) return
    if (await run(() => workspace.remove.mutateAsync(deleteId), 'Pohon draft dihapus.')) {
      setDeleteId(null)
      if (selectedId === deleteId) setSelectedId(null)
    }
  }
  return {
    ...workspace,
    search,
    setSearch,
    status,
    setStatus,
    rows: table.getRowModel().rows.map(row => row.original),
    selected,
    setSelectedId,
    formOpen,
    formTree: trees.find(tree => tree.id === editId) ?? null,
    openCreate: () => {
      setEditId(null)
      setFormOpen(true)
    },
    openEdit: (id: string) => {
      setEditId(id)
      setFormOpen(true)
    },
    closeForm: () => setFormOpen(false),
    deleteItem: trees.find(tree => tree.id === deleteId) ?? null,
    setDeleteId,
    deleteTree,
    feedback,
    setFeedback,
    run,
    exportCsv,
    pending:
      workspace.remove.isPending ||
      workspace.review.isPending ||
      workspace.publish.isPending ||
      workspace.availability.isPending
  }
}
