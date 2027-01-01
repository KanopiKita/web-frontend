import type { FormEventHandler } from 'react'

export interface SpeciesDto {
  id: string
  scientificName: string
  localName: string
  family?: string | null
  native: boolean
  iucnStatus?: string | null
  status: string
  image_url?: string | null
  createdAt?: string
  _count?: { trees: number; treeTemplates: number }
}

export interface SpeciesImageInput {
  name: string
  mime: 'image/jpeg' | 'image/png'
  base64: string
}

export interface CreateSpeciesInput {
  scientific_name: string
  local_name: string
  family?: string
  native?: boolean
  iucn_status?: string
  image?: SpeciesImageInput
}

export interface UpdateSpeciesInput {
  scientific_name?: string
  local_name?: string
  family?: string | null
  native?: boolean
  iucn_status?: string | null
  status?: 'active' | 'inactive'
  image?: SpeciesImageInput | null
}

export interface SpeciesFormValues {
  localName: string
  scientificName: string
  family: string
  native: boolean
  iucnStatus: 'LC' | 'NT' | 'VU' | 'EN' | 'CR'
}

export interface SpeciesTableProps {
  rows: SpeciesDto[]
  loading: boolean
  error: string | null
  onEdit: (species: SpeciesDto) => void
  onImage: (species: SpeciesDto) => void
  onDelete: (species: SpeciesDto) => void
}

export interface SpeciesFormDialogProps {
  open: boolean
  mode: 'create' | 'edit'
  editing?: SpeciesDto | null
  form: import('react-hook-form').UseFormReturn<SpeciesFormValues>
  imagePreview: string | null
  isPending: boolean
  error: string | null
  onClose: () => void
  onSubmit: FormEventHandler<HTMLFormElement>
  onChooseImage: (file: File | undefined) => void
  onRemoveImage: () => void
}

export interface SpeciesImageDialogProps {
  species: SpeciesDto | null
  preview: string | null
  isPending: boolean
  canSave: boolean
  error: string | null
  onClose: () => void
  onChooseImage: (file: File | undefined) => void
  onRemoveImage: () => void
  onSave: () => void
}

export interface DeleteSpeciesDialogProps {
  species: SpeciesDto | null
  isPending: boolean
  onClose: () => void
  onConfirm: () => void
}

export interface SpeciesPageState {
  rows: SpeciesDto[]
  loading: boolean
  error: string | null
  feedback: string | null
  feedbackType: 'success' | 'error'
  search: string
  nativeFilter: 'ALL' | 'NATIVE' | 'NON_NATIVE'
  iucnFilter: string
  formOpen: boolean
  formImagePreview: string | null
  editing: SpeciesDto | null
  imageSpecies: SpeciesDto | null
  imagePreview: string | null
  imageCanSave: boolean
  deleting: SpeciesDto | null
  form: import('react-hook-form').UseFormReturn<SpeciesFormValues>
  isPending: boolean
  isImagePending: boolean
  isDeleting: boolean
  setSearch: (value: string) => void
  setNativeFilter: (value: 'ALL' | 'NATIVE' | 'NON_NATIVE') => void
  setIucnFilter: (value: string) => void
  clearFeedback: () => void
  openCreate: () => void
  openEdit: (species: SpeciesDto) => void
  closeForm: () => void
  submitForm: FormEventHandler<HTMLFormElement>
  openImage: (species: SpeciesDto) => void
  closeImage: () => void
  chooseFormImage: (file: File | undefined) => void
  removeFormImage: () => void
  chooseDialogImage: (file: File | undefined) => void
  removeDialogImage: () => void
  saveImage: () => void
  openDelete: (species: SpeciesDto) => void
  closeDelete: () => void
  confirmDelete: () => void
}
