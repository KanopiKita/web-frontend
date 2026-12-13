'use client'

import { useEffect, useRef, useState } from 'react'

import { useRouter } from 'next/navigation'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import { useCan } from '@/features/access/hooks/useAccess'
import { insideArea, validateTreeImage } from '../lib'
import { readTreeImage } from '../api'
import { treeError } from '../errors'
import { treeCreatePageSchema } from '../schemas'
import type { TreeCreateFormValues, TreeInput, TreeTemplate } from '../types'
import { useTreeWorkspace } from './useTrees'

type Point = { client_uuid: string; latitude: number; longitude: number }

const distanceMeters = (a: Point, b: Point) => {
  const radius = 6371000
  const dLat = ((b.latitude - a.latitude) * Math.PI) / 180
  const dLon = ((b.longitude - a.longitude) * Math.PI) / 180
  const lat1 = (a.latitude * Math.PI) / 180
  const lat2 = (b.latitude * Math.PI) / 180
  const value =
    Math.sin(dLat / 2) ** 2 + Math.sin(dLon / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2)

  return 2 * radius * Math.asin(Math.sqrt(value))
}

export function useTreeCreatePage() {
  const router = useRouter()
  const workspace = useTreeWorkspace()
  const can = useCan()
  const form = useForm<TreeCreateFormValues>({
    resolver: zodResolver(treeCreatePageSchema),
    defaultValues: {
      mode: 'SINGLE',
      areaId: '',
      speciesId: '',
      barcode: '',
      latitude: '',
      longitude: '',
      health: 'HEALTHY',
      price: '',
      accuracy: '',
      quantity: 1,
      templateId: '',
      saveTemplate: false,
      templateName: ''
    }
  })
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [points, setPoints] = useState<Point[]>([])
  const [error, setError] = useState<string | null>(null)
  const [savedTemplate, setSavedTemplate] = useState<TreeTemplate | null>(null)
  const attempt = useRef<{ fingerprint: string; id: string } | null>(null)

  const areaId = form.watch('areaId')
  const mode = form.watch('mode')
  const quantity = form.watch('quantity')
  const area = workspace.areas.data?.find(item => item.id === areaId) ?? null
  const templateOptions = workspace.templates.data ?? []
  const canSaveTemplate = can('trees.templates.create')

  useEffect(() => {
    if (!file) {
      setPreview(null)
      return
    }

    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  useEffect(() => {
    if (mode === 'SINGLE') setPoints([])
  }, [mode])

  useEffect(() => {
    if (points.length > quantity) {
      setPoints(current => current.slice(0, quantity))
    }
  }, [quantity, points.length])

  const chooseImage = (image: File | undefined) => {
    if (!image) return
    try {
      validateTreeImage(image)
      setFile(image)
      setError(null)
    } catch (imageError) {
      setError(treeError(imageError))
    }
  }

  const applyTemplate = (templateId: string) => {
    form.setValue('templateId', templateId)
    if (!templateId) return

    const template = templateOptions.find(item => item.id === templateId)
    if (!template) return

    form.setValue('speciesId', template.species_id, { shouldValidate: true })
    form.setValue('health', template.initial_health)
    form.setValue('price', template.adoption_price == null ? '' : String(template.adoption_price))
    if (template.area_id) {
      form.setValue('areaId', template.area_id, { shouldValidate: true })
      setPoints([])
    }
  }

  const addPoint = (latitude: number, longitude: number) => {
    const currentArea = workspace.areas.data?.find(item => item.id === form.getValues('areaId')) ?? null

    if (!currentArea || !insideArea(currentArea, latitude, longitude)) {
      setError('Titik harus berada di dalam batas kawasan yang dipilih.')
      return
    }

    if (points.length >= quantity) {
      setError(`Jumlah titik sudah mencapai ${quantity}. Hapus titik atau ubah jumlah pohon.`)
      return
    }

    const candidate: Point = { client_uuid: crypto.randomUUID(), latitude, longitude }
    const existingTrees = (workspace.trees.data ?? []).filter(tree => tree.areaId === currentArea.id)

    const tooCloseToTree = existingTrees.some(tree => {
      if (tree.latitude === null || tree.longitude === null) return false
      return distanceMeters(candidate, { client_uuid: '', latitude: tree.latitude, longitude: tree.longitude }) < 3
    })

    if (tooCloseToTree) {
      setError('Titik terlalu dekat dengan pohon yang sudah terdaftar.')
      return
    }

    if (points.some(point => distanceMeters(point, candidate) < 3)) {
      setError('Titik terlalu dekat dengan titik lain pada batch ini.')
      return
    }

    setError(null)
    setPoints(current => [...current, candidate])
  }

  const removeLastPoint = () => setPoints(current => current.slice(0, -1))
  const clearPoints = () => setPoints([])

  const submit = form.handleSubmit(async values => {
    setError(null)
    setSavedTemplate(null)

    if (!workspace.canCreate) {
      setError('Anda tidak memiliki izin mengelola pohon.')
      return
    }

    const currentArea = workspace.areas.data?.find(item => item.id === values.areaId) ?? null
    if (!currentArea?.boundaries_geojson) {
      setError('Kawasan belum memiliki batas polygon.')
      return
    }

    try {
      const photo = file ? await readTreeImage(file) : undefined
      const price = values.price === '' ? null : Number(values.price)
      const common = {
        area_id: values.areaId,
        species_id: values.speciesId,
        initial_health: values.health,
        adoption_price: price,
        ...(photo ? { photo } : {}),
        ...(values.templateId ? { template_id: values.templateId } : {}),
        ...(values.saveTemplate && values.templateName.trim()
          ? { save_template: { name: values.templateName.trim() } }
          : {})
      }

      if (values.mode === 'BULK') {
        if (!points.length) {
          setError('Klik minimal satu titik pada peta.')
          return
        }
        if (points.length !== values.quantity) {
          setError(`Jumlah titik (${points.length}) harus sama dengan jumlah pohon (${values.quantity}).`)
          return
        }

        await workspace.bulkCreate.mutateAsync({
          ...common,
          points: points.map(point => ({
            client_uuid: point.client_uuid,
            lat: point.latitude,
            lon: point.longitude
          }))
        })
      } else {
        const latitude = Number(values.latitude)
        const longitude = Number(values.longitude)

        if (!insideArea(currentArea, latitude, longitude)) {
          setError('Koordinat pohon harus berada di dalam polygon kawasan.')
          return
        }

        const fields = {
          area_id: values.areaId,
          species_id: values.speciesId,
          barcode_uid: values.barcode || undefined,
          lat: latitude,
          lon: longitude,
          coordinate_source: 'MAP' as const,
          ...(values.accuracy ? { accuracy_m: Number(values.accuracy) } : {}),
          initial_health: values.health,
          adoption_price: price,
          ...(photo ? { photo } : {}),
          ...(values.templateId ? { template_id: values.templateId } : {}),
          ...(values.saveTemplate && values.templateName.trim()
            ? { save_template: { name: values.templateName.trim() } }
            : {})
        }
        const fingerprint = JSON.stringify(fields)

        if (attempt.current?.fingerprint !== fingerprint) {
          attempt.current = { fingerprint, id: crypto.randomUUID() }
        }

        const input: TreeInput = { ...fields, client_uuid: attempt.current.id }
        await workspace.create.mutateAsync(input)
      }

      if (values.saveTemplate) {
        const template = workspace.templates.data?.find(item => item.name === values.templateName.trim())
        setSavedTemplate(template ?? null)
      }

      router.push('/dashboard/trees')
    } catch (submitError) {
      setError(treeError(submitError))
    }
  })

  return {
    ...workspace,
    form,
    area,
    templates: workspace.templates,
    templateOptions,
    canSaveTemplate,
    file,
    preview,
    points,
    error,
    savedTemplate,
    chooseImage,
    removeImage: () => setFile(null),
    applyTemplate,
    addPoint,
    removeLastPoint,
    clearPoints,
    submit,
    pending:
      workspace.create.isPending ||
      workspace.bulkCreate.isPending ||
      workspace.session.isPending ||
      !workspace.profile
  }
}
