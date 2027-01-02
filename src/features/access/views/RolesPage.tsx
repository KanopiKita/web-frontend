'use client'

import { useMemo, useState } from 'react'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import DataTable from '@/components/ui/DataTable'
import FormDialog from '@/components/ui/FormDialog'
import PageHeader from '@/components/ui/PageHeader'
import Can from '../components/Can'
import { usePermissionsQuery, useRoleMutations, useRolesQuery } from '../hooks/useRbac'
import { useAccess } from '../hooks/useAccess'
import type { PermissionDto, RoleDto, RoleFormValues } from '../types'

const EMPTY_FORM: RoleFormValues = {
  code: '',
  name: '',
  description: '',
  scope_type: 'org',
  sort_order: 100
}

export default function RolesPage() {
  const { data: roles = [], isLoading, error } = useRolesQuery()
  const { data: permissions = [] } = usePermissionsQuery()
  const { create, update, remove, setPermissions } = useRoleMutations()
  const { access } = useAccess()
  const restrictedCatalog = access?.read_only_permission_catalog === true
  const [dialog, setDialog] = useState<{ mode: 'create' | 'edit'; row?: RoleDto } | null>(null)
  const [form, setForm] = useState<RoleFormValues>(EMPTY_FORM)
  const [permissionRole, setPermissionRole] = useState<RoleDto | null>(null)
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([])

  const groupedPermissions = useMemo(() => {
    const groups = new Map<string, PermissionDto[]>()

    for (const permission of permissions) {
      const module = permission.module ?? 'Lainnya'
      groups.set(module, [...(groups.get(module) ?? []), permission])
    }

    return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b))
  }, [permissions])

  const mutationError = [create.error, update.error, remove.error, setPermissions.error]
    .map(value => (value instanceof Error ? value.message : ''))
    .find(Boolean)

  const openCreate = () => {
    setForm(EMPTY_FORM)
    setDialog({ mode: 'create' })
  }

  const openEdit = (row: RoleDto) => {
    setForm({
      code: row.code,
      name: row.name,
      description: row.description ?? '',
      scope_type: row.scopeType,
      sort_order: row.sortOrder
    })
    setDialog({ mode: 'edit', row })
  }

  const openPermissions = (row: RoleDto) => {
    setPermissionRole(row)
    setSelectedPermissions(row.permissions.map(item => item.permission.code))
  }

  const submitRole = async () => {
    const input = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      scope_type: form.scope_type,
      sort_order: Number(form.sort_order)
    }

    if (dialog?.mode === 'edit' && dialog.row) {
      await update.mutateAsync({ id: dialog.row.id, input })
    } else {
      await create.mutateAsync({ code: form.code.trim(), ...input })
    }

    setDialog(null)
  }

  const togglePermission = (code: string) => {
    setSelectedPermissions(current =>
      current.includes(code) ? current.filter(item => item !== code) : [...current, code]
    )
  }

  const toggleModule = (items: PermissionDto[]) => {
    const codes = items.map(item => item.code)
    const allSelected = codes.every(code => selectedPermissions.includes(code))

    setSelectedPermissions(current =>
      allSelected ? current.filter(code => !codes.includes(code)) : [...new Set([...current, ...codes])]
    )
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <PageHeader
        title='Role'
        description='Role adalah kumpulan permission. SUPERADMIN selalu bypass semua pengecekan.'
        actions={
          <Can permission='roles.create'>
            <Button variant='contained' startIcon={<i className='ri-add-line' />} onClick={openCreate}>
              Tambah Role
            </Button>
          </Can>
        }
      />

      {(error || mutationError) && <Alert severity='error'>{error?.message ?? mutationError}</Alert>}

      <DataTable
        rows={roles}
        loading={isLoading}
        error={error?.message ?? null}
        getRowId={row => row.id}
        ariaLabel='Tabel role'
        minWidth={860}
        columns={[
          {
            id: 'code',
            header: 'Kode',
            cell: row => (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant='body2' sx={{ fontWeight: 700, fontFamily: 'monospace' }}>
                  {row.code}
                </Typography>
                {row.isSystem && <Chip size='small' color='primary' label='SYSTEM' sx={{ fontWeight: 700 }} />}
              </Box>
            )
          },
          { id: 'name', header: 'Nama', cell: row => row.name },
          { id: 'scope', header: 'Scope', cell: row => row.scopeType },
          { id: 'users', header: 'Pengguna', cell: row => row._count?.userRoles ?? 0 },
          { id: 'permissions', header: 'Permission', cell: row => (row.bypassPermissions ? 'Semua (bypass)' : row.permissions.length) },
          {
            id: 'actions',
            header: 'Aksi',
            align: 'right',
            cell: row => (
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                <Can permission='roles.permissions.manage'>
                  <IconButton
                    size='small'
                    title={row.bypassPermissions ? 'SUPERADMIN bypass semua permission' : 'Atur permission'}
                    disabled={row.bypassPermissions || (restrictedCatalog && row.isSystem)}
                    onClick={() => openPermissions(row)}
                  >
                    <i className='ri-key-2-line' />
                  </IconButton>
                </Can>
                <Can permission='roles.update'>
                  <IconButton size='small' title='Ubah' disabled={restrictedCatalog && row.isSystem} onClick={() => openEdit(row)}>
                    <i className='ri-edit-line' />
                  </IconButton>
                </Can>
                <Can permission='roles.delete'>
                  <IconButton
                    size='small'
                    color='error'
                    title='Hapus'
                    disabled={row.isSystem}
                    onClick={() => {
                      if (window.confirm(`Hapus role ${row.code}?`)) remove.mutate(row.id)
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
        title={dialog?.mode === 'edit' ? 'Ubah Role' : 'Tambah Role'}
        onClose={() => setDialog(null)}
        onSubmit={event => {
          event.preventDefault()
          void submitRole()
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
          helperText='Huruf besar, angka, atau garis bawah. Contoh: AREA_MANAGER'
        />
        <TextField
          label='Nama'
          value={form.name}
          onChange={event => setForm({ ...form, name: event.target.value })}
          required
          fullWidth
        />
        <TextField
          select
          label='Scope'
          value={form.scope_type}
          onChange={event => setForm({ ...form, scope_type: event.target.value })}
          fullWidth
        >
          {(restrictedCatalog ? ['org'] : ['system', 'org', 'area', 'assigned', 'self']).map(scope => (
            <MenuItem key={scope} value={scope}>
              {scope}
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
        <TextField
          label='Deskripsi'
          value={form.description}
          onChange={event => setForm({ ...form, description: event.target.value })}
          fullWidth
          multiline
          minRows={2}
        />
      </FormDialog>

      <Dialog open={Boolean(permissionRole)} onClose={() => setPermissionRole(null)} maxWidth='md' fullWidth>
        <DialogTitle>
          Permission untuk {permissionRole?.name}
          <Typography variant='caption' sx={{ display: 'block', color: 'text.secondary' }}>
            Pilih permission granular. Mengaktifkan aksi tulis sebaiknya juga mengaktifkan permission read terkait.
          </Typography>
        </DialogTitle>
        <DialogContent dividers sx={{ maxHeight: 560 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {groupedPermissions.map(([module, items]) => (
              <Box key={module} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
                    {module}
                  </Typography>
                  <Button size='small' onClick={() => toggleModule(items)}>
                    Pilih semua
                  </Button>
                </Box>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 0.5 }}>
                  {items.map(permission => (
                    <FormControlLabel
                      key={permission.code}
                      control={
                        <Checkbox
                          size='small'
                          checked={selectedPermissions.includes(permission.code)}
                          onChange={() => togglePermission(permission.code)}
                        />
                      }
                      label={
                        <Box>
                          <Typography variant='body2' sx={{ fontFamily: 'monospace' }}>
                            {permission.code}
                          </Typography>
                          <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                            {permission.name}
                          </Typography>
                        </Box>
                      }
                    />
                  ))}
                </Box>
              </Box>
            ))}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPermissionRole(null)}>Batal</Button>
          <Button
            variant='contained'
            disabled={setPermissions.isPending}
            onClick={() => {
              if (!permissionRole) return
              void setPermissions
                .mutateAsync({
                  id: permissionRole.id,
                  input: { permission_codes: selectedPermissions }
                })
                .then(() => setPermissionRole(null), () => undefined)
            }}
          >
            Simpan Permission
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
