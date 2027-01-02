'use client'

import { useEffect, useMemo, useState } from 'react'

import { useTreeWorkspace } from './useTrees'
import { csvTrees, filterTrees } from '../lib'
import { treeError } from '../errors'

export function useTreesPage() {
  const workspace = useTreeWorkspace()
  const [search, setSearch] = useState('')
  const [areaFilter, setAreaFilter] = useState('ALL')
  const [speciesFilter, setSpeciesFilter] = useState('ALL')
  const [healthFilter, setHealthFilter] = useState('ALL')
  const [status, setStatus] = useState('ALL')
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPageState] = useState(10)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<{ severity: 'success' | 'error'; message: string } | null>(null)
  const trees = useMemo(() => workspace.trees.data ?? [], [workspace.trees.data])

  const areaOptions = useMemo(() => {
    const map = new Map<string, string>()
    trees.forEach(tree => {
      if (!map.has(tree.area.id)) map.set(tree.area.id, tree.area.name)
    })

    return Array.from(map, ([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name))
  }, [trees])

  const speciesOptions = useMemo(() => {
    const map = new Map<string, { id: string; name: string }>()
    trees.forEach(tree => {
      if (!map.has(tree.species.id)) {
        map.set(tree.species.id, {
          id: tree.species.id,
          name: `${tree.species.localName} (${tree.species.scientificName})`
        })
      }
    })

    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name))
  }, [trees])

  const filteredTrees = useMemo(
    () =>
      filterTrees(trees, {
        search,
        areaId: areaFilter,
        speciesId: speciesFilter,
        healthStatus: healthFilter,
        status
      }),
    [trees, search, areaFilter, speciesFilter, healthFilter, status]
  )

  useEffect(() => {
    setPage(0)
  }, [search, areaFilter, speciesFilter, healthFilter, status])

  useEffect(() => {
    const lastPage = Math.max(0, Math.ceil(filteredTrees.length / rowsPerPage) - 1)
    if (page > lastPage) setPage(lastPage)
  }, [filteredTrees.length, page, rowsPerPage])

  const paginatedTrees = useMemo(
    () => filteredTrees.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [filteredTrees, page, rowsPerPage]
  )

  const selected = trees.find(tree => tree.id === selectedId) ?? null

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
      new Blob([csvTrees(filteredTrees)], { type: 'text/csv;charset=utf-8' })
    )
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'inventaris-pohon.csv'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const resetFilters = () => {
    setSearch('')
    setAreaFilter('ALL')
    setSpeciesFilter('ALL')
    setHealthFilter('ALL')
    setStatus('ALL')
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
    areaFilter,
    setAreaFilter,
    speciesFilter,
    setSpeciesFilter,
    healthFilter,
    setHealthFilter,
    status,
    setStatus,
    areaOptions,
    speciesOptions,
    resetFilters,
    rows: paginatedTrees,
    filteredTotal: filteredTrees.length,
    page,
    setPage,
    rowsPerPage,
    setRowsPerPage: (size: number) => {
      setPage(0)
      setRowsPerPageState(size)
    },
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
