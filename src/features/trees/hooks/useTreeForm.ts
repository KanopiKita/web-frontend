'use client'

import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTreeWorkspace } from './useTrees'
import { treeFormSchema } from '../schemas'
import { healthLabels, insideArea, validateTreeImage } from '../lib'
import { readTreeImage } from '../api'
import { treeError } from '../errors'
import type { TreeEditInput, TreeFormDialogProps, TreeFormValues, TreeInput } from '../types'

export function useTreeForm(props: TreeFormDialogProps) {
  const workspace = useTreeWorkspace()
  const { tree } = props
  const form = useForm<TreeFormValues>({
    resolver: zodResolver(treeFormSchema),
    defaultValues: {
      areaId: tree?.areaId ?? props.initialAreaId ?? '',
      speciesId: tree?.speciesId ?? '',
      barcode: tree?.barcodeUid ?? '',
      latitude: String(tree?.latitude ?? props.initialCoordinates?.latitude ?? ''),
      longitude: String(tree?.longitude ?? props.initialCoordinates?.longitude ?? ''),
      price: tree?.adoption_price == null ? '' : String(tree.adoption_price),
      accuracy: '',
      health: tree && tree.healthStatus in healthLabels ? (tree.healthStatus as TreeFormValues['health']) : 'HEALTHY'
    }
  })
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [removePhoto, setRemovePhoto] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [preparing, setPreparing] = useState(false)
  const attempt = useRef<{ fingerprint: string; id: string } | null>(null)
  const areaId = form.watch('areaId')
  const area = workspace.areas.data?.find(item => item.id === areaId) ?? null
  useEffect(() => {
    if (!file) {
      setPreview(null)
      return
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])
  const chooseImage = (image: File | undefined) => {
    if (!image) return
    try {
      validateTreeImage(image)
      setFile(image)
      setRemovePhoto(false)
      setError(null)
    } catch (error) {
      setError(treeError(error))
    }
  }
  const submit = form.handleSubmit(async values => {
    setError(null)
    if (!workspace.canCreate) {
      setError('Anda tidak memiliki izin mengelola pohon.')
      return
    }
    const lat = Number(values.latitude),
      lon = Number(values.longitude)
    if (!insideArea(area, lat, lon)) {
      setError('Koordinat pohon harus berada di dalam polygon kawasan.')
      return
    }
    setPreparing(true)
    try {
      const photo = file ? await readTreeImage(file) : undefined
      const price = values.price === '' ? null : Number(values.price)
      if (tree) {
        const data: TreeEditInput = { barcode_uid: values.barcode || null, adoption_price: price }
        if (values.speciesId !== tree.speciesId) data.species_id = values.speciesId
        if (values.health !== tree.healthStatus) data.initial_health = values.health
        if (lat !== tree.latitude || lon !== tree.longitude) {
          data.lat = lat
          data.lon = lon
        }
        if (photo) data.photo = photo
        else if (removePhoto) data.photo = null
        await workspace.update.mutateAsync({ id: tree.id, data })
      } else {
        const fields = {
          area_id: values.areaId,
          species_id: values.speciesId,
          barcode_uid: values.barcode || undefined,
          lat,
          lon,
          coordinate_source: 'MAP' as const,
          ...(values.accuracy ? { accuracy_m: Number(values.accuracy) } : {}),
          initial_health: values.health,
          adoption_price: price,
          ...(photo ? { photo } : {})
        }
        const fingerprint = JSON.stringify(fields)
        if (attempt.current?.fingerprint !== fingerprint) attempt.current = { fingerprint, id: crypto.randomUUID() }
        const input: TreeInput = { ...fields, client_uuid: attempt.current.id }
        await workspace.create.mutateAsync(input)
      }
      props.onSaved?.()
      props.onClose()
    } catch (error) {
      setError(treeError(error))
    } finally {
      setPreparing(false)
    }
  })
  return {
    ...workspace,
    form,
    area,
    file,
    preview: preview ?? (removePhoto ? null : (tree?.photo_url ?? null)),
    error,
    chooseImage,
    removeImage: () => {
      setFile(null)
      setRemovePhoto(true)
    },
    submit,
    pending: preparing || workspace.create.isPending || workspace.update.isPending
  }
}
