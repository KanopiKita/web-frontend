'use client'

import { useMemo, useState } from 'react'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import DataTable from '@/components/ui/DataTable'
import FormDialog from '@/components/ui/FormDialog'
import PageHeader from '@/components/ui/PageHeader'
import Can from '../components/Can'
import { usePermissionMutations, usePermissionsQuery } from '../hooks/useRbac'
import { useAccess } from '../hooks/useAccess'
import type { PermissionDto, PermissionFormValues } from '../types'

const EMPTY_FORM: PermissionFormValues = {
  code: '',
  name: '',
  module: '',
  kind: 'ACTION',
  description: '',
  legacy_codes: ''
}

export default function PermissionsPage() {
  const { data = [], isLoading, error } = usePermissionsQuery()
  const { create, update, remove } = usePermissionMutations()
  const { access } = useAccess()
  const catalogOnly = access?.read_only_permission_catalog === true
  const [search, setSearch] = useState('')
  const [moduleFilter, setModuleFilter] = useState('')
  const [dialog, setDialog] = useState<{ mode: 'create' | 'edit'; row?: PermissionDto } | null>(null)
  const [form, setForm] = useState<PermissionFormValues>(EMPTY_FORM)

  const modules = useMemo(
    () => [...new Set(data.map(item => item.module).filter((value): value is string => Boolean(value)))].sort(),
    [data]
  )

  const rows = useMemo(() => {
    const term = search.toLowerCase()

    return data.filter(item => {
      const matchesSearch =
        item.code.toLowerCase().includes(term) ||
        item.name.toLowerCase().includes(term) ||
        (item.module ?? '').toLowerCase().includes(term)

      return matchesSearch && (!moduleFilter || item.module === moduleFilter)
    })
  }, [data, moduleFilter, search])

  const mutationError = [create.error, update.error, remove.error]
    .map(errorValue => (errorValue instanceof Error ? errorValue.message : ''))
    .find(Boolean)

  const openCreate = () => {
    setForm(EMPTY_FORM)
    setDialog({ mode: 'create' })
  }

  const openEdit = (row: PermissionDto) => {
    setForm({
      code: row.code,
      name: row.name,
      module: row.module ?? '',
      kind: row.kind,
      description: row.description ?? '',
      legacy_codes: row.legacyCodes.join(', ')
    })
    setDialog({ mode: 'edit', row })
  }

  const submit = async () => {
    const input = {
      name: form.name.trim(),
      module: form.module.trim() || null,
      kind: form.kind,
      description: form.description.trim() || null,
      legacy_codes: form.legacy_codes
        .split(',')
        .map(value => value.trim())
        .filter(Boolean)
    }

    if (dialog?.mode === 'edit' && dialog.row) {
      await update.mutateAsync({ id: dialog.row.id, input })
    } else {
      await create.mutateAsync({ code: form.code.trim(), ...input })
    }

    setDialog(null)
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <PageHeader
        title='Permission'
        description='Daftar hak akses granular untuk menu, aksi, dan endpoint API.'
        actions={
          !catalogOnly && <Can permission='permissions.create'>
            <Button variant='contained' startIcon={<i className='ri-add-line' />} onClick={openCreate}>
              Tambah Permission
            </Button>
          </Can>
        }
      />

      {(error || mutationError) && <Alert severity='error'>{error?.message ?? mutationError}</Alert>}

      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <TextField
          size='small'
          label='Cari permission'
          value={search}
          onChange={event => setSearch(event.target.value)}
          sx={{ minWidth: 260 }}
        />
        <TextField
          size='small'
          select
          label='Module'
          value={moduleFilter}
          onChange={event => setModuleFilter(event.target.value)}
          sx={{ minWidth: 180 }}
        >
          <MenuItem value=''>Semua module</MenuItem>
          {modules.map(module => (
            <MenuItem key={module} value={module}>
              {module}
            </MenuItem>
          ))}
        </TextField>
      </Box>

      <DataTable
        rows={rows}
        loading={isLoading}
        error={error?.message ?? null}
        getRowId={row => row.id}
        ariaLabel='Tabel permission'
        minWidth={900}
        columns={[
          {
            id: 'code',
            header: 'Kode',
            cell: row => (
              <Box>
                <Typography variant='body2' sx={{ fontWeight: 700, fontFamily: 'monospace' }}>
                  {row.code}
                </Typography>
                {row.legacyCodes.length > 0 && (
                  <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                    Legacy: {row.legacyCodes.join(', ')}
                  </Typography>
                )}
              </Box>
            )
          },
          { id: 'name', header: 'Nama', cell: row => row.name },
          { id: 'module', header: 'Module', cell: row => row.module ?? '—' },
          {
            id: 'kind',
            header: 'Jenis',
            cell: row => <Chip size='small' label={row.kind} sx={{ fontWeight: 700 }} />
          },
          {
            id: 'usage',
            header: 'Dipakai',
            cell: row => `${row._count?.roles ?? 0} role · ${row._count?.menus ?? 0} menu`
          },
          {
            id: 'actions',
            header: 'Aksi',
            align: 'right',
            cell: row => (
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                <Can permission='permissions.update'>
                  <IconButton size='small' title='Ubah' disabled={catalogOnly} onClick={() => openEdit(row)}>
                    <i className='ri-edit-line' />
                  </IconButton>
                </Can>
                <Can permission='permissions.delete'>
                  <IconButton
                    size='small'
                    color='error'
                    title='Hapus'
                    disabled={catalogOnly}
                    onClick={() => {
                      if (window.confirm(`Hapus permission ${row.code}?`)) remove.mutate(row.id)
                    }}
                  >
                    <i className='ri-delete-bin-line' />
                  </IconButton>
                </Can>
              </Box>
            )
          }
        ]}
      />

      <FormDialog
        open={Boolean(dialog)}
        title={dialog?.mode === 'edit' ? 'Ubah Permission' : 'Tambah Permission'}
        onClose={() => setDialog(null)}
        onSubmit={event => {
          event.preventDefault()
          void submit()
        }}
        submitting={create.isPending || update.isPending}
        submitLabel='Simpan'
        maxWidth='sm'
      >
        <TextField
          label='Kode'
          value={form.code}
          disabled={dialog?.mode === 'edit'}
          onChange={event => setForm({ ...form, code: event.target.value })}
          required
          fullWidth
          helperText='Format: module.action, contoh users.read'
        />
        <TextField
          label='Nama'
          value={form.name}
          onChange={event => setForm({ ...form, name: event.target.value })}
          required
          fullWidth
        />
        <TextField
          label='Module'
          value={form.module}
          onChange={event => setForm({ ...form, module: event.target.value })}
          fullWidth
        />
        <TextField
          select
          label='Jenis'
          value={form.kind}
          onChange={event => setForm({ ...form, kind: event.target.value as PermissionFormValues['kind'] })}
          fullWidth
        >
          {['READ', 'CREATE', 'UPDATE', 'DELETE', 'MANAGE', 'ACTION', 'MENU'].map(kind => (
            <MenuItem key={kind} value={kind}>
              {kind}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          label='Legacy codes'
          value={form.legacy_codes}
          onChange={event => setForm({ ...form, legacy_codes: event.target.value })}
          fullWidth
          helperText='Pisahkan dengan koma. Dipakai untuk kompatibilitas klien lama.'
        />
        <TextField
          label='Deskripsi'
          value={form.description}
          onChange={event => setForm({ ...form, description: event.target.value })}
          fullWidth
          multiline
          minRows={2}
        />
      </FormDialog>
    </Box>
  )
}
