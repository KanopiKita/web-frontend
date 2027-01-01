'use client'

import { useEffect, useMemo, useState } from 'react'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import { useRolesQuery, useUserRoleMutation, useUserRolesQuery } from '@/features/access/hooks/useRbac'
import type { ManageUserRolesDialogProps } from '../types'

export default function ManageUserRolesDialog({ user, onClose, onSaved }: ManageUserRolesDialogProps) {
  const { data: roles = [], error: rolesError } = useRolesQuery()
  const { data: current, isLoading, error: currentError } = useUserRolesQuery(user?.id ?? null)
  const mutation = useUserRoleMutation()
  const [globalRoleIds, setGlobalRoleIds] = useState<string[]>([])
  const [orgRoleIds, setOrgRoleIds] = useState<string[]>([])
  const [selectedOrganization, setSelectedOrganization] = useState('')

  const singleRole = current?.organization_role_limit === 1
  const orgId = selectedOrganization || user?.organizationId || (singleRole ? current?.roles[0]?.orgId : null)

  useEffect(() => {
    setSelectedOrganization('')
  }, [user?.id])

  useEffect(() => {
    if (!current) return

    setGlobalRoleIds(current.roles.filter(item => !item.orgId).map(item => item.roleId))
    setOrgRoleIds(current.roles.filter(item => item.orgId === orgId).map(item => item.roleId))
  }, [current, orgId])

  const orgRoles = useMemo(() => roles.filter(role => role.scopeType !== 'system'), [roles])
  const globalRoles = useMemo(() => roles.filter(role => role.scopeType === 'system'), [roles])

  const toggle = (currentIds: string[], roleId: string) =>
    currentIds.includes(roleId) ? currentIds.filter(id => id !== roleId) : [...currentIds, roleId]

  const save = async () => {
    if (!user) return

    try {
      if (!singleRole) {
        await mutation.mutateAsync({ userId: user.id, input: { org_id: null, role_ids: globalRoleIds } })
      }

      if (orgId) {
        await mutation.mutateAsync({ userId: user.id, input: { org_id: orgId, role_ids: orgRoleIds } })
      }

      onSaved(`Role untuk ${user.name} berhasil diperbarui.`)
      onClose()
    } catch {
      // Error is rendered below from mutation.error.
    }
  }

  const errorMessage = (mutation.error ?? rolesError ?? currentError)?.message

  return (
    <Dialog open={Boolean(user)} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle>
        Atur Role Pengguna
        <Typography variant='caption' sx={{ display: 'block', color: 'text.secondary' }}>
          {user?.name} · {user?.email}
        </Typography>
      </DialogTitle>
      <DialogContent dividers>
        {errorMessage && (
          <Alert severity='error' sx={{ mb: 2 }}>
            {errorMessage}
          </Alert>
        )}

        {singleRole ? (
          <Stack spacing={2}>
            <TextField select label='Organisasi' value={orgId ?? ''} disabled={current?.editable === false || mutation.isPending}
              onChange={event => setSelectedOrganization(event.target.value)}>
              <MenuItem value='' disabled>Pilih organisasi</MenuItem>
              {current?.organizations?.map(org => <MenuItem key={org.id} value={org.id}>{org.name}</MenuItem>)}
            </TextField>
            <TextField select label='Role organisasi' value={orgRoleIds[0] ?? ''}
              disabled={!orgId || current?.editable === false || mutation.isPending || current?.roles.some(
                membership => membership.orgId === orgId && membership.role.bypassPermissions
              )}
              onChange={event => setOrgRoleIds(event.target.value ? [event.target.value] : [])}>
              <MenuItem value=''>Tanpa role aktif</MenuItem>
              {orgRoles.map(role => <MenuItem key={role.id} value={role.id}>{role.name} ({role.code})</MenuItem>)}
              {current?.roles.filter(item => item.orgId === orgId && item.role.scopeType === 'system').map(item => (
                <MenuItem key={item.roleId} value={item.roleId} disabled>{item.role.name}</MenuItem>
              ))}
            </TextField>
          </Stack>
        ) : <>
        <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 1 }}>
          Role Platform (global)
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 0.5, mb: 3 }}>
          {globalRoles.map(role => (
            <FormControlLabel
              key={role.id}
              control={
                <Checkbox
                  size='small'
                  checked={globalRoleIds.includes(role.id)}
                  onChange={() => setGlobalRoleIds(currentIds => toggle(currentIds, role.id))}
                  disabled={role.isSystem && !role.bypassPermissions}
                />
              }
              label={`${role.name} (${role.code})`}
            />
          ))}
        </Box>

        <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 1 }}>
          Role Organisasi {orgId ? '' : '(tidak ada organisasi aktif)'}
        </Typography>
        {isLoading ? (
          <Typography variant='body2' color='text.secondary'>
            Memuat role...
          </Typography>
        ) : orgId ? (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 0.5 }}>
            {orgRoles.map(role => (
              <FormControlLabel
                key={role.id}
                control={
                  <Checkbox
                    size='small'
                    checked={orgRoleIds.includes(role.id)}
                    onChange={() => setOrgRoleIds(currentIds => toggle(currentIds, role.id))}
                  />
                }
                label={`${role.name} (${role.code})`}
              />
            ))}
          </Box>
        ) : (
          <Typography variant='body2' color='text.secondary'>
            Pengguna ini tidak memiliki organisasi aktif.
          </Typography>
        )}
        </>}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Batal</Button>
        <Button variant='contained' onClick={() => void save()} disabled={
          mutation.isPending || isLoading || !current || Boolean(rolesError || currentError) ||
          (singleRole && (!orgId || current.editable === false || current.roles.some(
            membership => membership.orgId === orgId && membership.role.bypassPermissions
          )))
        }>
          Simpan Role
        </Button>
      </DialogActions>
    </Dialog>
  )
}
