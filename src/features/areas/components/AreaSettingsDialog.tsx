'use client'

import { useEffect, useState } from 'react'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Controller, useForm } from 'react-hook-form'

import { useCan } from '@/features/access/hooks/useAccess'

import { areasApi } from '../api'
import { areaError } from '../errors'
import { useAreaDetailMutations, useAreaOverview } from '../hooks/useAreaDetail'
import { areaFormSchema, areaProfileSchema } from '../schemas'
import type { Area, AreaFormValues, AreaProfile, AreaProfileFormValues } from '../types'

const EMPTY_PROFILE: AreaProfileFormValues = {
  area_status: '',
  rka_certificate_no: '',
  rka_document_status: '',
  mitigation_start_date: '',
  water_tank_count: '',
  water_tank_capacity_m3: '',
  water_facilities: '',
  maintenance_frequency: '',
  local_community_count: '',
  fire_extinguishers: false,
  conventional_firebreak: false,
  fire_prevention_tech: false,
  notes: ''
}

const numberOrNull = (value: string) => (value.trim() === '' ? null : Number(value))
const textOrNull = (value: string) => (value.trim() === '' ? null : value.trim())
const dateOrNull = (value: string) => (value.trim() === '' ? null : new Date(value).toISOString())

function profileToForm(profile: AreaProfile): AreaProfileFormValues {
  return {
    area_status: profile.area_status ?? '',
    rka_certificate_no: profile.rka_certificate_no ?? '',
    rka_document_status: profile.rka_document_status ?? '',
    mitigation_start_date: profile.mitigation_start_date ? profile.mitigation_start_date.slice(0, 10) : '',
    water_tank_count: profile.water_tank_count?.toString() ?? '',
    water_tank_capacity_m3: profile.water_tank_capacity_m3?.toString() ?? '',
    water_facilities: profile.water_facilities ?? '',
    maintenance_frequency: profile.maintenance_frequency ?? '',
    local_community_count: profile.local_community_count?.toString() ?? '',
    fire_extinguishers: profile.fire_extinguishers,
    conventional_firebreak: profile.conventional_firebreak,
    fire_prevention_tech: profile.fire_prevention_tech,
    notes: profile.notes ?? ''
  }
}

interface AreaSettingsDialogProps {
  open: boolean
  area: Area
  documentPending: boolean
  canReview: boolean
  canPublish: boolean
  pending: boolean
  onClose: () => void
  onUploadDocument: (file: File) => void
  onOpenDocument: (documentId: string) => void
  onStartWebgis: () => void
  onReviewLegal: (status: 'verified' | 'pending') => void
  onPublish: () => void
}

export default function AreaSettingsDialog({
  open,
  area,
  documentPending,
  canReview,
  canPublish,
  pending,
  onClose,
  onUploadDocument,
  onOpenDocument,
  onStartWebgis,
  onReviewLegal,
  onPublish
}: AreaSettingsDialogProps) {
  const can = useCan()
  const queryClient = useQueryClient()
  const [tab, setTab] = useState(0)
  const [infoFeedback, setInfoFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  )
  const [profileFeedback, setProfileFeedback] = useState<string | null>(null)

  const overview = useAreaOverview(area.id, open)
  const mutations = useAreaDetailMutations(area.id)

  const infoForm = useForm<AreaFormValues>({
    resolver: zodResolver(areaFormSchema),
    defaultValues: { name: area.name, description: area.description ?? '', org_id: area.ownerOrgId ?? '' }
  })

  const profileForm = useForm<AreaProfileFormValues>({
    resolver: zodResolver(areaProfileSchema),
    defaultValues: EMPTY_PROFILE
  })

  useEffect(() => {
    if (!open) return
    setTab(0)
    setInfoFeedback(null)
    setProfileFeedback(null)
    infoForm.reset({
      name: area.name,
      description: area.description ?? '',
      org_id: area.ownerOrgId ?? ''
    })
  }, [open, area.id, area.name, area.description, area.ownerOrgId, infoForm])

  useEffect(() => {
    if (open && overview.data?.profile) {
      profileForm.reset(profileToForm(overview.data.profile))
    }
  }, [open, overview.data?.profile, profileForm])

  const updateInfo = useMutation({
    mutationFn: (values: AreaFormValues) =>
      areasApi.update({
        id: area.id,
        input: { name: values.name.trim(), description: values.description.trim() }
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['areas'] })
      setInfoFeedback({ type: 'success', message: 'Informasi kawasan berhasil diperbarui.' })
    },
    onError: error => setInfoFeedback({ type: 'error', message: areaError(error) })
  })

  const submitInfo = infoForm.handleSubmit(values => {
    setInfoFeedback(null)
    updateInfo.mutate(values)
  })

  const submitProfile = profileForm.handleSubmit(async values => {
    setProfileFeedback(null)
    try {
      await mutations.updateProfile.mutateAsync({
        area_status: textOrNull(values.area_status),
        rka_certificate_no: textOrNull(values.rka_certificate_no),
        rka_document_status: values.rka_document_status || null,
        mitigation_start_date: dateOrNull(values.mitigation_start_date),
        water_tank_count: numberOrNull(values.water_tank_count),
        water_tank_capacity_m3: numberOrNull(values.water_tank_capacity_m3),
        water_facilities: textOrNull(values.water_facilities),
        maintenance_frequency: values.maintenance_frequency || null,
        local_community_count: numberOrNull(values.local_community_count),
        fire_extinguishers: values.fire_extinguishers,
        conventional_firebreak: values.conventional_firebreak,
        fire_prevention_tech: values.fire_prevention_tech,
        notes: textOrNull(values.notes)
      })
      setProfileFeedback('Profil kawasan berhasil disimpan.')
    } catch (error) {
      setProfileFeedback(areaError(error))
    }
  })

  const infoPending = updateInfo.isPending
  const profilePending = mutations.updateProfile.isPending

  return (
    <Dialog open={open} onClose={infoPending || profilePending ? undefined : onClose} maxWidth='md' fullWidth>
      <DialogTitle component='div' sx={{ pr: 6 }}>
        <Typography variant='h6' component='span' sx={{ fontWeight: 700, display: 'block' }}>
          Pengaturan Kawasan
        </Typography>
        <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5 }}>
          {area.name}
        </Typography>
        <IconButton
          aria-label='Tutup pengaturan kawasan'
          onClick={onClose}
          disabled={infoPending || profilePending}
          sx={{ position: 'absolute', right: 16, top: 16 }}
        >
          <i className='ri-close-line' />
        </IconButton>
      </DialogTitle>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 3 }}>
        <Tabs value={tab} onChange={(_, value: number) => setTab(value)}>
          <Tab label='Informasi' />
          <Tab label='Profil & Dokumen' />
          <Tab label='Batas Wilayah' />
        </Tabs>
      </Box>

      <DialogContent dividers>
        {tab === 0 && (
          <Box
            component='form'
            onSubmit={submitInfo}
            sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}
          >
            {infoFeedback && <Alert severity={infoFeedback.type}>{infoFeedback.message}</Alert>}
            <TextField
              label='Nama Kawasan'
              required
              disabled={infoPending}
              {...infoForm.register('name')}
              error={Boolean(infoForm.formState.errors.name)}
              helperText={infoForm.formState.errors.name?.message}
            />
            <TextField
              label='Deskripsi / Informasi Umum'
              multiline
              minRows={3}
              disabled={infoPending}
              {...infoForm.register('description')}
              error={Boolean(infoForm.formState.errors.description)}
              helperText={infoForm.formState.errors.description?.message}
            />
            <Box>
              <Button
                type='submit'
                variant='contained'
                disabled={infoPending}
                sx={{ bgcolor: '#176B4D', '&:hover': { bgcolor: '#104D39' } }}
              >
                {infoPending ? 'Menyimpan...' : 'Simpan Informasi'}
              </Button>
            </Box>
          </Box>
        )}

        {tab === 1 && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {profileFeedback && (
              <Alert severity={profileFeedback.includes('berhasil') ? 'success' : 'error'}>
                {profileFeedback}
              </Alert>
            )}
            {overview.isPending ? (
              <Box sx={{ py: 6, textAlign: 'center' }}>
                <CircularProgress size={28} />
              </Box>
            ) : (
              <>
                {overview.data && (
                  <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 2 }}>
                    <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 1 }}>
                      Status & Dokumen
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                      <Chip size='small' label={`Legal: ${overview.data.area.legal_status}`} />
                      <Chip size='small' label={`Publikasi: ${overview.data.area.publication_status}`} />
                      <Chip
                        size='small'
                        label={`RKA: ${overview.data.profile.rka_document_status ?? 'Belum ada'}`}
                      />
                    </Box>
                    {overview.data.profile.rka_certificate_no && (
                      <Typography variant='body2' sx={{ mt: 1.5 }}>
                        Sertifikat RKA: {overview.data.profile.rka_certificate_no}
                      </Typography>
                    )}
                    {overview.data.profile.mitigation_start_date && (
                      <Typography variant='body2'>
                        Mulai mitigasi: {overview.data.profile.mitigation_start_date.slice(0, 10)}
                      </Typography>
                    )}
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 2 }}>
                      {canReview && area.legalStatus !== 'verified' && (
                        <Button
                          size='small'
                          variant='outlined'
                          disabled={pending}
                          onClick={() => onReviewLegal('verified')}
                        >
                          Verifikasi Legalitas
                        </Button>
                      )}
                      {canReview && area.legalStatus === 'verified' && (
                        <Button
                          size='small'
                          color='warning'
                          variant='outlined'
                          disabled={pending}
                          onClick={() => onReviewLegal('pending')}
                        >
                          Batalkan Verifikasi
                        </Button>
                      )}
                      {canPublish && area.publicationStatus !== 'PUBLISHED' && (
                        <Button
                          size='small'
                          variant='contained'
                          disabled={
                            pending ||
                            !area.boundaries_geojson ||
                            area.legalStatus !== 'verified' ||
                            !((area.documents?.length ?? 0) + (area.legalDocUrls?.length ?? 0))
                          }
                          onClick={onPublish}
                        >
                          Publikasikan Kawasan
                        </Button>
                      )}
                    </Box>
                  </Box>
                )}

                <Box
                  component='form'
                  onSubmit={submitProfile}
                  sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}
                >
                  <TextField label='Status Kawasan' {...profileForm.register('area_status')} fullWidth />
                  <TextField label='No. Sertifikat RKA' {...profileForm.register('rka_certificate_no')} fullWidth />
                  <Controller
                    name='rka_document_status'
                    control={profileForm.control}
                    render={({ field }) => (
                      <TextField {...field} select label='Status Dokumen RKA' fullWidth>
                        <MenuItem value=''>Belum diisi</MenuItem>
                        <MenuItem value='NATIONAL'>Terdaftar Nasional</MenuItem>
                        <MenuItem value='INTERNATIONAL'>Terdaftar Internasional</MenuItem>
                        <MenuItem value='UNREGISTERED'>Belum Terdaftar</MenuItem>
                      </TextField>
                    )}
                  />
                  <TextField
                    label='Tanggal Mulai Mitigasi'
                    type='date'
                    {...profileForm.register('mitigation_start_date')}
                    slotProps={{ inputLabel: { shrink: true } }}
                    fullWidth
                  />
                  <TextField
                    label='Jumlah Tendon Air'
                    type='number'
                    {...profileForm.register('water_tank_count')}
                    fullWidth
                  />
                  <TextField
                    label='Kapasitas Tendon (m³)'
                    type='number'
                    {...profileForm.register('water_tank_capacity_m3')}
                    fullWidth
                  />
                  <TextField label='Fasilitas Air Lainnya' {...profileForm.register('water_facilities')} fullWidth />
                  <Controller
                    name='maintenance_frequency'
                    control={profileForm.control}
                    render={({ field }) => (
                      <TextField {...field} select label='Frekuensi Perawatan' fullWidth>
                        <MenuItem value=''>Belum diisi</MenuItem>
                        <MenuItem value='ONCE_PER_YEAR'>1x per tahun</MenuItem>
                        <MenuItem value='TWICE_PER_YEAR'>2x per tahun</MenuItem>
                        <MenuItem value='MORE_THAN_TWICE'>Lebih dari 2x per tahun</MenuItem>
                      </TextField>
                    )}
                  />
                  <TextField
                    label='Jumlah Masyarakat Lokal Terlibat'
                    type='number'
                    {...profileForm.register('local_community_count')}
                    fullWidth
                  />
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
                    <Controller
                      name='fire_extinguishers'
                      control={profileForm.control}
                      render={({ field }) => (
                        <FormControlLabel
                          control={
                            <Checkbox checked={field.value} onChange={(_, checked) => field.onChange(checked)} />
                          }
                          label='APAR'
                        />
                      )}
                    />
                    <Controller
                      name='conventional_firebreak'
                      control={profileForm.control}
                      render={({ field }) => (
                        <FormControlLabel
                          control={
                            <Checkbox checked={field.value} onChange={(_, checked) => field.onChange(checked)} />
                          }
                          label='Sekat bakar'
                        />
                      )}
                    />
                    <Controller
                      name='fire_prevention_tech'
                      control={profileForm.control}
                      render={({ field }) => (
                        <FormControlLabel
                          control={
                            <Checkbox checked={field.value} onChange={(_, checked) => field.onChange(checked)} />
                          }
                          label='Teknologi pencegahan'
                        />
                      )}
                    />
                  </Box>
                  <TextField
                    label='Catatan'
                    {...profileForm.register('notes')}
                    fullWidth
                    multiline
                    minRows={2}
                    sx={{ gridColumn: { sm: '1 / -1' } }}
                  />
                  <Box sx={{ gridColumn: { sm: '1 / -1' } }}>
                    {can('areas.profile.update') && (
                      <Button type='submit' variant='contained' disabled={profilePending}>
                        {profilePending ? 'Menyimpan...' : 'Simpan Profil'}
                      </Button>
                    )}
                  </Box>
                </Box>

                <Box>
                  <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 1 }}>
                    Dokumen Kawasan
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {area.documents?.map(document => (
                      <Button
                        key={document.id}
                        size='small'
                        variant='outlined'
                        startIcon={<i className='ri-file-text-line' />}
                        disabled={documentPending}
                        onClick={() => onOpenDocument(document.id)}
                        sx={{ justifyContent: 'flex-start' }}
                      >
                        {document.name}
                      </Button>
                    ))}
                    {area.legalDocUrls?.map((url, index) => (
                      <Button
                        key={`${url}-${index}`}
                        size='small'
                        variant='outlined'
                        component='a'
                        href={url}
                        target='_blank'
                        rel='noopener noreferrer'
                        startIcon={<i className='ri-link' />}
                        sx={{ justifyContent: 'flex-start' }}
                      >
                        Dokumen legal #{index + 1}
                      </Button>
                    ))}
                    {!area.documents?.length && !area.legalDocUrls?.length && (
                      <Typography variant='body2' color='text.secondary'>
                        Belum ada dokumen kawasan.
                      </Typography>
                    )}
                    {can('areas.documents.manage') && (
                      <Box sx={{ mt: 1 }}>
                        <Button
                          variant='outlined'
                          size='small'
                          component='label'
                          disabled={documentPending}
                          startIcon={<i className='ri-upload-2-line' />}
                          sx={{ textTransform: 'none' }}
                        >
                          {documentPending ? 'Menyimpan dokumen...' : 'Unggah / Tambah Dokumen Legal'}
                          <input
                            hidden
                            type='file'
                            accept='.pdf,.jpg,.jpeg,.png'
                            onChange={event => {
                              const file = event.target.files?.[0]
                              if (file) onUploadDocument(file)
                              event.target.value = ''
                            }}
                          />
                        </Button>
                        <Typography variant='caption' color='text.secondary' display='block' sx={{ mt: 0.5 }}>
                          PDF/JPG/PNG maksimal 5 MB. Mengubah dokumen legal akan menurunkan status publikasi ke
                          draft sampai ditinjau dan dipublikasikan ulang.
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Box>
              </>
            )}
          </Box>
        )}

        {tab === 2 && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Alert severity='info'>
              Mode kelola WebGIS dipakai untuk menggambar, mengimpor SHP/GeoJSON, atau mengedit batas polygon
              kawasan.
            </Alert>
            <Box>
              <Button
                variant='contained'
                startIcon={<i className='ri-map-2-line' />}
                onClick={onStartWebgis}
                sx={{ bgcolor: '#176B4D', '&:hover': { bgcolor: '#104D39' } }}
              >
                Mulai Kelola WebGIS
              </Button>
            </Box>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2.5 }}>
        <Button onClick={onClose} disabled={infoPending || profilePending} sx={{ textTransform: 'none' }}>
          Tutup
        </Button>
      </DialogActions>
    </Dialog>
  )
}
