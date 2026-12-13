'use client'

import { useMemo, useState } from 'react'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Chip from '@mui/material/Chip'
import FormControlLabel from '@mui/material/FormControlLabel'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import DataTable from '@/components/ui/DataTable'
import FormDialog from '@/components/ui/FormDialog'
import PageHeader from '@/components/ui/PageHeader'
import Can from '../components/Can'
import { useMenuMutations, useMenusQuery, usePermissionsQuery } from '../hooks/useRbac'
import type { MenuDto, MenuFormValues } from '../types'

const EMPTY_FORM: MenuFormValues = {
  key: '',
  label: '',
  href: '',
  icon: '',
  type: 'PAGE',
  parent_id: '',
  permission_code: '',
  sort_order: 0,
  show_label: true,
  is_active: true
}

export default function MenusPage() {
  const { data: menus = [], isLoading, error } = useMenusQuery()
  const { data: permissions = [] } = usePermissionsQuery()
  const { create, update, remove } = useMenuMutations()
  const [dialog, setDialog] = useState<{ mode: 'create' | 'edit'; row?: MenuDto } | null>(null)
  const [form, setForm] = useState<MenuFormValues>(EMPTY_FORM)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'GROUP' | 'PAGE'>('ALL')

  const flatMenus = useMemo(() => {
    const flatten = (nodes: MenuDto[], depth = 0): Array<{ node: MenuDto; depth: number }> =>
      nodes.flatMap(node => [{ node, depth }, ...flatten(node.children, depth + 1)])

    return flatten(menus)
  }, [menus])
  const parentOptions = flatMenus.filter(item => !dialog?.row || item.node.id !== dialog.row.id)

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase()

    return flatMenus.filter(({ node }) => {
      const matchesType = typeFilter === 'ALL' || node.type === typeFilter
      const matchesSearch =
        !term ||
        node.label.toLowerCase().includes(term) ||
        node.key.toLowerCase().includes(term) ||
        (node.href ?? '').toLowerCase().includes(term) ||
        (node.permission?.code ?? '').toLowerCase().includes(term)

      return matchesType && matchesSearch
    })
  }, [flatMenus, search, typeFilter])

  const mutationError = [create.error, update.error, remove.error]
    .map(value => (value instanceof Error ? value.message : ''))
    .find(Boolean)

  const openCreate = (parent?: MenuDto) => {
    setForm({
      ...EMPTY_FORM,
      parent_id: parent?.id ?? '',
      type: parent ? 'PAGE' : 'GROUP',
      sort_order: (parent?.children.length ?? 0) * 10
    })
    setDialog({ mode: 'create' })
  }

  const openEdit = (row: MenuDto) => {
    setForm({
      key: row.key,
      label: row.label,
      href: row.href ?? '',
      icon: row.icon ?? '',
      type: row.type,
      parent_id: row.parent_id ?? '',
      permission_code: row.permission?.code ?? '',
      sort_order: row.sort_order,
      show_label: row.show_label,
      is_active: row.is_active
    })
    setDialog({ mode: 'edit', row })
  }

  const submit = async () => {
    const input = {
      label: form.label.trim(),
      href: form.type === 'PAGE' ? form.href.trim() : null,
      icon: form.icon.trim() || null,
      type: form.type,
      parent_id: form.parent_id || null,
      permission_code: form.permission_code || null,
      sort_order: Number(form.sort_order),
      show_label: form.show_label,
      is_active: form.is_active
    }

    if (dialog?.mode === 'edit' && dialog.row) {
      await update.mutateAsync({ id: dialog.row.id, input })
    } else {
      await create.mutateAsync({ key: form.key.trim(), ...input })
    }

    setDialog(null)
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <PageHeader
        title='Menu'
        description='Struktur navigasi dinamis. Parent menu mengelompokkan menu anak; akses ditentukan permission.'
        actions={
          <Can permission='menus.create'>
            <Button variant='contained' startIcon={<i className='ri-add-line' />} onClick={() => openCreate()}>
              Tambah Menu
            </Button>
          </Can>
        }
      />

      {(error || mutationError) && <Alert severity='error'>{error?.message ?? mutationError}</Alert>}

      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <TextField
          size='small'
          label='Cari menu'
          placeholder='Label, key, href, atau permission'
          value={search}
          onChange={event => setSearch(event.target.value)}
          sx={{ minWidth: 300, flex: '0 1 360px' }}
        />
        <TextField
          size='small'
          select
          label='Tipe'
          value={typeFilter}
          onChange={event => setTypeFilter(event.target.value as 'ALL' | 'GROUP' | 'PAGE')}
          sx={{ minWidth: 160 }}
        >
          <MenuItem value='ALL'>Semua tipe</MenuItem>
          <MenuItem value='GROUP'>GROUP</MenuItem>
          <MenuItem value='PAGE'>PAGE</MenuItem>
        </TextField>
        <Typography variant='body2' sx={{ color: 'text.secondary' }}>
          {rows.length} dari {flatMenus.length} menu
        </Typography>
      </Box>

      <DataTable
        rows={rows}
        loading={isLoading}
        error={error?.message ?? null}
        getRowId={row => row.node.id}
        ariaLabel='Tabel menu'
        minWidth={980}
        columns={[
          {
            id: 'label',
            header: 'Menu',
            cell: row => (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, pl: row.depth * 3 }}>
                <i className={row.node.icon ?? 'ri-circle-fill'} />
                <Box>
                  <Typography variant='body2' sx={{ fontWeight: row.depth === 0 ? 700 : 500 }}>
                    {row.node.label}
                  </Typography>
                  <Typography variant='caption' sx={{ color: 'text.secondary', fontFamily: 'monospace' }}>
                    {row.node.key}
                  </Typography>
                </Box>
              </Box>
            )
          },
          { id: 'type', header: 'Tipe', cell: row => <Chip size='small' label={row.node.type} /> },
          {
            id: 'href',
            header: 'Href',
            cell: row => (row.node.href ? <code>{row.node.href}</code> : '—')
          },
          {
            id: 'permission',
            header: 'Permission',
            cell: row =>
              row.node.permission ? (
                <Chip size='small' label={row.node.permission.code} sx={{ fontFamily: 'monospace' }} />
              ) : (
                '—'
              )
          },
          { id: 'order', header: 'Urutan', cell: row => row.node.sort_order },
          {
            id: 'status',
            header: 'Status',
            cell: row => (
              <Chip
                size='small'
                color={row.node.is_active ? 'success' : 'default'}
                label={row.node.is_active ? 'Aktif' : 'Nonaktif'}
              />
            )
          },
          {
            id: 'actions',
            header: 'Aksi',
            align: 'right',
            cell: row => (
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                {row.node.type === 'GROUP' && (
                  <Can permission='menus.create'>
                    <IconButton size='small' title='Tambah child' onClick={() => openCreate(row.node)}>
                      <i className='ri-add-line' />
                    </IconButton>
                  </Can>
                )}
                <Can permission='menus.update'>
                  <IconButton size='small' title='Ubah' onClick={() => openEdit(row.node)}>
                    <i className='ri-edit-line' />
                  </IconButton>
                </Can>
                <Can permission='menus.delete'>
                  <IconButton
                    size='small'
                    color='error'
                    title='Hapus'
                    onClick={() => {
                      if (window.confirm(`Hapus menu ${row.node.label}?`)) remove.mutate(row.node.id)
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
        title={dialog?.mode === 'edit' ? 'Ubah Menu' : 'Tambah Menu'}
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
          label='Key'
          value={form.key}
          disabled={dialog?.mode === 'edit'}
          onChange={event => setForm({ ...form, key: event.target.value })}
          required
          fullWidth
          helperText='Unik dan immutable. Contoh: dashboard.users'
        />
        <TextField
          label='Label'
          value={form.label}
          onChange={event => setForm({ ...form, label: event.target.value })}
          required
          fullWidth
        />
        <TextField
          select
          label='Tipe'
          value={form.type}
          onChange={event => setForm({ ...form, type: event.target.value as MenuFormValues['type'] })}
          fullWidth
        >
          <MenuItem value='GROUP'>GROUP</MenuItem>
          <MenuItem value='PAGE'>PAGE</MenuItem>
        </TextField>
        <TextField
          select
          label='Parent'
          value={form.parent_id}
          onChange={event => setForm({ ...form, parent_id: event.target.value })}
          fullWidth
        >
          <MenuItem value=''>Tanpa parent</MenuItem>
          {parentOptions.map(item => (
            <MenuItem key={item.node.id} value={item.node.id}>
              {'— '.repeat(item.depth)}
              {item.node.label}
            </MenuItem>
          ))}
        </TextField>
        {form.type === 'PAGE' && (
          <TextField
            label='Href'
            value={form.href}
            onChange={event => setForm({ ...form, href: event.target.value })}
            required
            fullWidth
            helperText='Contoh: /dashboard/users'
          />
        )}
        <TextField
          label='Icon'
          value={form.icon}
          onChange={event => setForm({ ...form, icon: event.target.value })}
          fullWidth
          helperText='Class Remix Icon, contoh ri-user-line'
        />
        <TextField
          select
          label='Permission'
          value={form.permission_code}
          onChange={event => setForm({ ...form, permission_code: event.target.value })}
          fullWidth
          required={form.type === 'PAGE'}
        >
          <MenuItem value=''>Tanpa permission</MenuItem>
          {permissions.map(permission => (
            <MenuItem key={permission.id} value={permission.code}>
              {permission.code} — {permission.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          label='Urutan'
          type='number'
          value={form.sort_order}
          onChange={event => setForm({ ...form, sort_order: Number(event.target.value) })}
          fullWidth
        />
        <Box sx={{ display: 'flex', gap: 2 }}>
          <FormControlLabel
            control={
              <Checkbox
                checked={form.show_label}
                onChange={event => setForm({ ...form, show_label: event.target.checked })}
              />
            }
            label='Tampilkan label grup'
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={form.is_active}
                onChange={event => setForm({ ...form, is_active: event.target.checked })}
              />
            }
            label='Aktif'
          />
        </Box>
      </FormDialog>
    </Box>
  )
}
