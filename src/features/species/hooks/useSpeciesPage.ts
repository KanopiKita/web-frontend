'use client'

import { useEffect, useMemo, useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import { readSpeciesImage } from '../api'
import { EMPTY_SPECIES_FORM, filterSpecies, speciesToForm } from '../lib'
import { speciesFormSchema } from '../schemas'
import type { SpeciesDto, SpeciesFormValues, SpeciesPageState } from '../types'
import { useSpeciesList, useSpeciesMutations } from './useSpecies'

const validateImage = (file: File) => {
  if (!['image/jpeg', 'image/png'].includes(file.type)) {
    throw new Error('Gambar harus JPG atau PNG.')
  }
  if (!file.size || file.size > 5 * 1024 * 1024) {
    throw new Error('Ukuran gambar maksimal 5 MB.')
  }
}

export function useSpeciesPage(): SpeciesPageState {
  const list = useSpeciesList()
  const { create, update, remove } = useSpeciesMutations()
  const [feedback, setFeedback] = useState<string | null>(null)
  const [feedbackType, setFeedbackType] = useState<'success' | 'error'>('success')
  const [search, setSearch] = useState('')
  const [nativeFilter, setNativeFilter] = useState<'ALL' | 'NATIVE' | 'NON_NATIVE'>('ALL')
  const [iucnFilter, setIucnFilter] = useState('ALL')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<SpeciesDto | null>(null)
  const [imageSpecies, setImageSpecies] = useState<SpeciesDto | null>(null)
  const [deleting, setDeleting] = useState<SpeciesDto | null>(null)
  const [formImage, setFormImage] = useState<File | null>(null)
  const [formPreview, setFormPreview] = useState<string | null>(null)
  const [dialogImage, setDialogImage] = useState<File | null>(null)
  const [dialogPreview, setDialogPreview] = useState<string | null>(null)
  const [dialogRemove, setDialogRemove] = useState(false)

  const form = useForm<SpeciesFormValues>({
    resolver: zodResolver(speciesFormSchema),
    defaultValues: EMPTY_SPECIES_FORM
  })

  useEffect(() => {
    if (!formImage) {
      if (!editing) setFormPreview(null)
      return
    }

    const url = URL.createObjectURL(formImage)
    setFormPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [formImage, editing])

  const rows = useMemo(
    () => filterSpecies(list.data ?? [], search, nativeFilter, iucnFilter),
    [list.data, search, nativeFilter, iucnFilter]
  )

  const error = list.error instanceof Error ? list.error.message : null

  const showFeedback = (type: 'success' | 'error', message: string) => {
    setFeedbackType(type)
    setFeedback(message)
  }

  const resetFormState = () => {
    setFormOpen(false)
    setEditing(null)
    setFormImage(null)
    setFormPreview(null)
    form.reset(EMPTY_SPECIES_FORM)
  }

  const openCreate = () => {
    resetFormState()
    setFormOpen(true)
  }

  const openEdit = (species: SpeciesDto) => {
    resetFormState()
    setEditing(species)
    form.reset(speciesToForm(species))
    setFormPreview(species.image_url ?? null)
    setFormOpen(true)
  }

  const closeForm = () => resetFormState()

  const chooseFormImage = (file: File | undefined) => {
    if (!file) return

    try {
      validateImage(file)
      setFormImage(file)
      setFeedback(null)
    } catch (imageError) {
      showFeedback('error', imageError instanceof Error ? imageError.message : 'Gambar tidak valid.')
    }
  }

  const removeFormImage = () => {
    setFormImage(null)
    setFormPreview(null)
  }

  const submitForm = form.handleSubmit(async values => {
    setFeedback(null)

    try {
      const image = formImage ? await readSpeciesImage(formImage) : undefined
      const payload = {
        local_name: values.localName,
        family: values.family || null,
        native: values.native,
        iucn_status: values.iucnStatus || null,
        ...(image ? { image } : {})
      }

      if (editing) {
        // Nama ilmiah terkunci saat edit; jangan kirim ulang agar tidak memicu validasi lock.
        await update.mutateAsync({ id: editing.id, input: payload })
      } else {
        await create.mutateAsync({
          ...payload,
          scientific_name: values.scientificName,
          family: payload.family ?? undefined,
          iucn_status: payload.iucn_status ?? undefined
        })
      }

      showFeedback(
        'success',
        editing
          ? `Spesies "${values.localName} (${values.scientificName})" berhasil diperbarui.`
          : `Spesies "${values.localName} (${values.scientificName})" berhasil ditambahkan ke Katalog Master Spesies!`
      )
      resetFormState()
    } catch (submitError) {
      showFeedback('error', submitError instanceof Error ? submitError.message : 'Gagal menyimpan spesies.')
    }
  })

  const openImage = (species: SpeciesDto) => {
    setImageSpecies(species)
    setDialogImage(null)
    setDialogPreview(species.image_url ?? null)
    setDialogRemove(false)
    setFeedback(null)
  }

  const closeImage = () => {
    if (dialogPreview?.startsWith('blob:')) URL.revokeObjectURL(dialogPreview)
    setImageSpecies(null)
    setDialogImage(null)
    setDialogPreview(null)
    setDialogRemove(false)
  }

  const chooseDialogImage = (file: File | undefined) => {
    if (!file) return

    try {
      validateImage(file)
      if (dialogPreview?.startsWith('blob:')) URL.revokeObjectURL(dialogPreview)
      setDialogImage(file)
      setDialogPreview(URL.createObjectURL(file))
      setDialogRemove(false)
    } catch (imageError) {
      showFeedback('error', imageError instanceof Error ? imageError.message : 'Gambar tidak valid.')
    }
  }

  const removeDialogImage = () => {
    if (dialogPreview?.startsWith('blob:')) URL.revokeObjectURL(dialogPreview)
    setDialogImage(null)
    setDialogPreview(null)
    setDialogRemove(true)
  }

  const saveImage = async () => {
    if (!imageSpecies) return

    try {
      const image = dialogImage ? await readSpeciesImage(dialogImage) : dialogRemove ? null : undefined

      if (image !== undefined) {
        await update.mutateAsync({ id: imageSpecies.id, input: { image } })
      }

      showFeedback('success', 'Gambar spesies berhasil diperbarui.')
      closeImage()
    } catch (imageError) {
      showFeedback('error', imageError instanceof Error ? imageError.message : 'Gagal memperbarui gambar spesies.')
    }
  }

  const openDelete = (species: SpeciesDto) => {
    setDeleting(species)
    setFeedback(null)
  }

  const closeDelete = () => setDeleting(null)

  const confirmDelete = async () => {
    if (!deleting) return

    try {
      const result = await remove.mutateAsync(deleting.id)

      showFeedback(
        'success',
        result.deactivated
          ? `Spesies "${deleting.localName}" dinonaktifkan karena masih dipakai pohon/template.`
          : `Spesies "${deleting.localName}" berhasil dihapus.`
      )
      setDeleting(null)
    } catch (deleteError) {
      showFeedback('error', deleteError instanceof Error ? deleteError.message : 'Gagal menghapus spesies.')
    }
  }

  return {
    rows,
    loading: list.isPending,
    error,
    feedback,
    feedbackType,
    search,
    nativeFilter,
    iucnFilter,
    formOpen,
    formImagePreview: formPreview,
    editing,
    imageSpecies,
    imagePreview: dialogPreview,
    imageCanSave: Boolean(dialogImage || dialogRemove),
    deleting,
    form,
    isPending: create.isPending || update.isPending,
    isImagePending: update.isPending,
    isDeleting: remove.isPending,
    setSearch,
    setNativeFilter,
    setIucnFilter,
    clearFeedback: () => setFeedback(null),
    openCreate,
    openEdit,
    closeForm,
    submitForm,
    openImage,
    closeImage,
    chooseFormImage,
    removeFormImage,
    chooseDialogImage,
    removeDialogImage,
    saveImage,
    openDelete,
    closeDelete,
    confirmDelete
  }
}
