import type { FormEventHandler, ReactNode } from 'react'

export type StatusTone = 'success' | 'warning' | 'error' | 'info' | 'neutral'

export interface PageHeaderProps {
  title: string
  description?: string
  actions?: ReactNode
}

export interface DataTableColumn<T> {
  id: string
  header: ReactNode
  cell: (row: T) => ReactNode
  align?: 'left' | 'center' | 'right'
  width?: number | string
}

export interface DataTableProps<T> {
  rows: T[]
  columns: DataTableColumn<T>[]
  getRowId: (row: T) => string
  loading?: boolean
  error?: string | null
  emptyMessage?: string
  minWidth?: number
  ariaLabel?: string
}

export interface FormDialogProps {
  open: boolean
  title: string
  onClose: () => void
  onSubmit: FormEventHandler<HTMLFormElement>
  submitting?: boolean
  submitLabel: string
  submittingLabel?: string
  submitColor?: 'primary' | 'error' | 'success' | 'inherit'
  maxWidth?: 'xs' | 'sm' | 'md'
  children: ReactNode
}

export interface StatusChipProps {
  label: string
  tone?: StatusTone
}
