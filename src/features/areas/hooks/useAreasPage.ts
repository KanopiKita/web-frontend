'use client'

import { useCallback, useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useCan } from '@/features/access/hooks/useAccess'
import { useActiveRole } from '@/libs/rbacConfig'
import { areasApi, readBoundaryFiles, readDocument } from '../api'
import { areaError } from '../errors'
import { combineLayers, normalizeGeometry } from '../lib'
import { useAreas } from './useAreas'
import type { AreaFormValues, AreaGeometry, ImportLayer, AreaInput } from '../types'
import { useTreeInventory } from '@/features/trees'

export function useAreasPage() {
  const { user, role } = useActiveRole()
  const can = useCan()
  const session = useQuery({
    queryKey: ['areas-session', user.id, role],
    queryFn: areasApi.session,
    enabled: Boolean(user.id)
  })
  const profile = session.data
  const platform = profile?.active_role === 'SUPERADMIN' || Boolean(profile?.capabilities.includes('system.admin'))
  const canManage = Boolean(
    profile && (platform || can('areas.update') || can('areas.create') || can('areas.publish'))
  )
  const scope = `${profile?.id}:${profile?.active_org_id}:${profile?.active_role}`
  const queries = useAreas(scope, Boolean(profile), platform)
  const canReadTrees = Boolean(profile && (can('trees.read') || can('submission.review.scoped') || profile.capabilities.includes('submission.review.scoped')))
  const canRegisterTree = Boolean(profile && (platform || profile.capabilities.includes('tree.register.scoped')))
  const trees = useTreeInventory(scope, canReadTrees)
  const [placingTree, setPlacingTree] = useState(false)
  const [treeFormOpen, setTreeFormOpen] = useState(false)
  const [treeEditId, setTreeEditId] = useState<string | null>(null)
  const [treeCoordinates, setTreeCoordinates] = useState<{ latitude: number; longitude: number } | null>(null)
  const areas = queries.areas.data ?? []
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(false)
  const [drawing, setDrawing] = useState(false)
  const [preparing, setPreparing] = useState(false)
  const [draft, setDraft] = useState<AreaGeometry | null>(null)
  const [original, setOriginal] = useState<AreaGeometry | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [formId, setFormId] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<{ severity: 'success' | 'error' | 'info'; message: string } | null>(null)
  const [confirmAction, setConfirmAction] = useState<(() => void) | null>(null)
  const [importing, setImporting] = useState(false)
  const [layers, setLayers] = useState<ImportLayer[]>([])
  const [selectedLayers, setSelectedLayers] = useState<number[]>([])
  const [documentPending, setDocumentPending] = useState(false)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const selected = areas.find(area => area.id === selectedId) ?? null
  const dirty = editing && (drawing || JSON.stringify(draft) !== JSON.stringify(original))
  const pending =
    preparing ||
    importing ||
    queries.create.isPending ||
    queries.update.isPending ||
    queries.publish.isPending ||
    queries.remove.isPending

  useEffect(() => {
    setSelectedId(null)
    setEditing(false)
    setDraft(null)
    setFormOpen(false)
    setLayers([])
    setDetailsOpen(false)
    setDeleteId(null)
    setPlacingTree(false)
    setTreeFormOpen(false)
  }, [scope])
  useEffect(() => {
    if (!dirty) return
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    const click = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest('a[href]') : null
      if (
        target &&
        target.getAttribute('href') !== '#' &&
        !window.confirm('Buang perubahan batas yang belum disimpan?')
      ) {
        event.preventDefault()
        event.stopPropagation()
      }
    }
    window.addEventListener('beforeunload', handler)
    document.addEventListener('click', click, true)
    return () => {
      window.removeEventListener('beforeunload', handler)
      document.removeEventListener('click', click, true)
    }
  }, [dirty])

  const guard = (action: () => void) => {
    if (pending) return
    if (dirty) setConfirmAction(() => action)
    else action()
  }
  const select = (id: string) =>
    guard(() => {
      setEditing(false)
      setSelectedId(id)
      setPlacingTree(false)
    })
  const beginEdit = (id: string) =>
    guard(() => {
      const area = areas.find(item => item.id === id)
      if (!area) return
      setSelectedId(id)
      setOriginal(area.boundaries_geojson)
      setDraft(area.boundaries_geojson)
      setEditing(true)
      setPlacingTree(false)
      setDetailsOpen(false)
      setFeedback(null)
    })
  const openDetails = (id: string) =>
    guard(() => {
      setEditing(false)
      setSelectedId(id)
      setDetailsOpen(true)
    })
  const requestDelete = (id: string) =>
    guard(() => {
      setEditing(false)
      setDeleteError(null)
      setDeleteId(id)
    })
  const deleteArea = async () => {
    if (!deleteId) return
    setDeleteError(null)
    try {
      await queries.remove.mutateAsync(deleteId)
      if (selectedId === deleteId) {
        setSelectedId(null)
        setDetailsOpen(false)
      }
      setDeleteId(null)
      setFeedback({ severity: 'success', message: 'Kawasan berhasil dihapus.' })
    } catch (error) {
      setDeleteError(areaError(error))
    }
  }
  const changeDraft = useCallback((geometry: AreaGeometry | null) => setDraft(geometry), [])
  const startTree = () =>
    guard(() => {
      setEditing(false)
      setPlacingTree(true)
    })
  const pickTree = (latitude: number, longitude: number) => {
    setTreeCoordinates({ latitude, longitude })
    setTreeEditId(null)
    setPlacingTree(false)
    setTreeFormOpen(true)
  }
  const editTree = (id: string) =>
    guard(() => {
      setEditing(false)
      setPlacingTree(false)
      setTreeEditId(id)
      setTreeFormOpen(true)
    })
  const mapError = useCallback((message: string) => setFeedback({ severity: 'error', message }), [])
  const cancelEdit = () =>
    guard(() => {
      setEditing(false)
      setDraft(null)
    })
  const openForm = (id: string | null) =>
    guard(() => {
      setEditing(false)
      setFormId(id)
      setFormError(null)
      setFormOpen(true)
    })

  const saveForm = async (values: AreaFormValues, file: File | null) => {
    setFormError(null)
    setPreparing(true)
    try {
      const input: AreaInput = {
        name: values.name,
        description: values.description,
        ...(platform && !formId ? { org_id: values.org_id } : {}),
        ...(file ? { sk_document: await readDocument(file) } : {})
      }
      const area = formId
        ? await queries.update.mutateAsync({ id: formId, input })
        : await queries.create.mutateAsync(input)
      setFormOpen(false)
      setSelectedId(area.id)
      setFeedback({
        severity: 'success',
        message: formId ? 'Informasi kawasan diperbarui.' : 'Kawasan dibuat. Gunakan ikon edit untuk membuat batas.'
      })
    } catch (error) {
      setFormError(areaError(error))
    } finally {
      setPreparing(false)
    }
  }
  const saveBoundary = async () => {
    if (!selectedId) return
    try {
      const geometry = draft ? normalizeGeometry(draft) : null
      await queries.update.mutateAsync({ id: selectedId, input: { boundaries_geojson: geometry } })
      setEditing(false)
      setFeedback({
        severity: 'success',
        message: 'Batas disimpan. Kawasan menjadi draft dan legalitas perlu ditinjau kembali.'
      })
    } catch (error) {
      mapError(areaError(error))
    }
  }
  const importFiles = async (files: File[]) => {
    if (!files.length) return
    setImporting(true)
    try {
      const result = await readBoundaryFiles(files)
      setLayers(result)
      setSelectedLayers(result.map((_, index) => index))
    } catch (error) {
      mapError(areaError(error))
    } finally {
      setImporting(false)
    }
  }
  const importFile = async (file: File | undefined) => {
    if (file) await importFiles([file])
  }
  const uploadLegalDocument = async (file: File) => {
    if (!selectedId) return
    setDocumentPending(true)
    try {
      const document = await readDocument(file)
      await queries.update.mutateAsync({ id: selectedId, input: { sk_document: document } })
      setFeedback({
        severity: 'success',
        message: 'Dokumen legal berhasil disimpan. Kawasan menjadi draft dan legalitas perlu ditinjau kembali.'
      })
    } catch (error) {
      mapError(areaError(error))
    } finally {
      setDocumentPending(false)
    }
  }
  const applyImport = () => {
    try {
      const geometry = combineLayers(layers.filter((_, index) => selectedLayers.includes(index)))
      setDraft(geometry)
      setLayers([])
    } catch (error) {
      mapError(areaError(error))
    }
  }
  const publish = async () => {
    if (!selectedId) return
    try {
      await queries.publish.mutateAsync(selectedId)
      setFeedback({ severity: 'success', message: 'Kawasan dipublikasikan.' })
    } catch (error) {
      mapError(areaError(error))
    }
  }
  const reviewLegal = async (status: string) => {
    if (!selectedId) return
    try {
      await queries.update.mutateAsync({ id: selectedId, input: { legal_status: status } })
      setFeedback({ severity: 'success', message: 'Status legalitas diperbarui.' })
    } catch (error) {
      mapError(areaError(error))
    }
  }
  const openDocument = async (id: string) => {
    if (!selectedId) return
    setDocumentPending(true)
    try {
      const { url } = await areasApi.document(selectedId, id)
      const link = document.createElement('a')
      link.href = url
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      link.click()
    } catch (error) {
      mapError(areaError(error))
    } finally {
      setDocumentPending(false)
    }
  }
  return {
    ...queries,
    trees,
    canRegisterTree,
    placingTree,
    startTree,
    pickTree,
    editTree,
    cancelTree: () => setPlacingTree(false),
    treeFormOpen,
    treeCoordinates,
    treeEditItem: trees.data?.find(tree => tree.id === treeEditId) ?? null,
    closeTreeForm: () => setTreeFormOpen(false),
    session,
    platform,
    canManage,
    canDelete: platform || profile?.active_role === 'ADMIN',
    profile,
    areaList: areas,
    selected,
    selectedId,
    search,
    setSearch,
    editing,
    draft,
    dirty,
    formOpen,
    formArea: areas.find(area => area.id === formId) ?? null,
    formError,
    feedback,
    setFeedback,
    confirmAction,
    setConfirmAction,
    importing,
    layers,
    setLayers,
    selectedLayers,
    setSelectedLayers,
    pending,
    documentPending,
    select,
    beginEdit,
    openDetails,
    detailsOpen,
    closeDetails: () => setDetailsOpen(false),
    requestDelete,
    deleteArea,
    deleteAreaItem: areas.find(area => area.id === deleteId) ?? null,
    deleteError,
    closeDelete: () => setDeleteId(null),
    changeDraft,
    setDrawing,
    mapError,
    cancelEdit,
    openForm,
    saveForm,
    closeForm: () => setFormOpen(false),
    saveBoundary,
    importFile,
    importFiles,
    uploadLegalDocument,
    applyImport,
    publish,
    reviewLegal,
    openDocument
  }
}
