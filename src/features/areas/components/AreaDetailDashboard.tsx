'use client'

import { useEffect, useMemo, useState } from 'react'

import dynamic from 'next/dynamic'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'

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
import Stack from '@mui/material/Stack'
import Tab from '@mui/material/Tab'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Tabs from '@mui/material/Tabs'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import Can from '@/features/access/components/Can'
import { useCan } from '@/features/access/hooks/useAccess'
import type { TreeRecord } from '@/features/trees'
import { areaError } from '../errors'
import { formatHectares } from '../lib'
import {
  useAreaCarbon,
  useAreaContributions,
  useAreaDetailMutations,
  useAreaMonitoring,
  useAreaOverview,
  useAreaZones
} from '../hooks/useAreaDetail'
import AreaAdoptionPricing from './AreaAdoptionPricing'
import AreaZonesPanel from './AreaZonesPanel'
import MeasurementHistory from './MeasurementHistory'
import { areaProfileSchema, carbonStratumSchema, measurementSchema } from '../schemas'
import type {
  Area,
  AreaCarbonStratum,
  AreaProfile,
  AreaProfileFormValues,
  AreaGeometry,
  CarbonStratumFormValues,
  MeasurementFormValues
} from '../types'

const AreaBoundaryMap = dynamic(() => import('./AreaBoundaryMap'), {
  ssr: false,
  loading: () => (
    <Box sx={{ height: 420, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <CircularProgress />
    </Box>
  )
})

type Props = {
  area: Area | null
  trees: TreeRecord[]
  onOpenDocument: (documentId: string) => void
  canReview: boolean
  canPublish: boolean
  pending: boolean
  onReviewLegal: (status: 'verified' | 'pending') => void
  onPublish: () => void
  editingMap: boolean
  mapDraft: AreaGeometry | null
  mapDisabled: boolean
  canRegisterTree: boolean
  placingTree: boolean
  onMapChange: (geometry: AreaGeometry | null) => void
  onDrawingChange: (drawing: boolean) => void
  onMapImport: () => void
  onSaveMap: () => void
  onCancelMap: () => void
  onRegisterTree: () => void
  onCancelTree: () => void
  onPickTree: (latitude: number, longitude: number) => void
  onEditTree: (id: string) => void
  onUploadDocument?: (file: File) => void
  documentPending?: boolean
}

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

const EMPTY_STRATUM: CarbonStratumFormValues = {
  code: '',
  name: '',
  stratum_area_ha: '',
  sample_plot_area_ha: '',
  population_n: '',
  sample_n: '',
  t_student: '',
  mean_carbon_stock: '',
  standard_deviation: '',
  standard_error: '',
  ci95_mean: '',
  total_carbon_stock: '',
  ci95_total: '',
  sampling_error_pct: '',
  cv_ton: '',
  ton_c: '',
  ton_c_ha: '',
  ton_co2eq_ha: ''
}

const EMPTY_MEASUREMENT: MeasurementFormValues = {
  tree_id: '',
  measured_at: new Date().toISOString().slice(0, 10),
  height_m: '',
  dbh_cm: '',
  health_status: '',
  fertilized: false,
  watered: false,
  photo_url: '',
  notes: ''
}

const numberOrNull = (value: string) => (value.trim() === '' ? null : Number(value))
const numberOrUndefined = (value: string) => (value.trim() === '' ? undefined : Number(value))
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

function stratumToForm(stratum: AreaCarbonStratum): CarbonStratumFormValues {
  const value = (input: number | null) => (input === null ? '' : String(input))

  return {
    code: stratum.code,
    name: stratum.name ?? '',
    stratum_area_ha: value(stratum.stratum_area_ha),
    sample_plot_area_ha: value(stratum.sample_plot_area_ha),
    population_n: value(stratum.population_n),
    sample_n: value(stratum.sample_n),
    t_student: value(stratum.t_student),
    mean_carbon_stock: value(stratum.mean_carbon_stock),
    standard_deviation: value(stratum.standard_deviation),
    standard_error: value(stratum.standard_error),
    ci95_mean: value(stratum.ci95_mean),
    total_carbon_stock: value(stratum.total_carbon_stock),
    ci95_total: value(stratum.ci95_total),
    sampling_error_pct: value(stratum.sampling_error_pct),
    cv_ton: value(stratum.cv_ton),
    ton_c: value(stratum.ton_c),
    ton_c_ha: value(stratum.ton_c_ha),
    ton_co2eq_ha: value(stratum.ton_co2eq_ha)
  }
}

const StatCard = ({ label, value, hint }: { label: string; value: string | number; hint?: string }) => (
  <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 2, minWidth: 0 }}>
    <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 600 }}>
      {label}
    </Typography>
    <Typography variant='h5' sx={{ fontWeight: 700, mt: 0.5, overflowWrap: 'anywhere' }}>
      {value}
    </Typography>
    {hint && (
      <Typography variant='caption' sx={{ color: 'text.secondary' }}>
        {hint}
      </Typography>
    )}
  </Box>
)

const Empty = ({ message }: { message: string }) => (
  <Box sx={{ py: 6, textAlign: 'center' }}>
    <Typography variant='body2' color='text.secondary'>
      {message}
    </Typography>
  </Box>
)

export default function AreaDetailDashboard({
  area,
  trees,
  onOpenDocument,
  canReview,
  canPublish,
  pending,
  onReviewLegal,
  onPublish,
  editingMap,
  mapDraft,
  mapDisabled,
  canRegisterTree,
  placingTree,
  onMapChange,
  onDrawingChange,
  onMapImport,
  onSaveMap,
  onCancelMap,
  onRegisterTree,
  onCancelTree,
  onPickTree,
  onEditTree,
  onUploadDocument,
  documentPending
}: Props) {
  const areaId = area?.id ?? null
  const can = useCan()
  const [tab, setTab] = useState(0)
  const [profileFeedback, setProfileFeedback] = useState<string | null>(null)
  const [stratumDialog, setStratumDialog] = useState<AreaCarbonStratum | 'new' | null>(null)
  const [measurementOpen, setMeasurementOpen] = useState(false)
  const [carbonFeedback, setCarbonFeedback] = useState<string | null>(null)
  const [measurementFeedback, setMeasurementFeedback] = useState<string | null>(null)
  const [mapError, setMapError] = useState<string | null>(null)

  const overview = useAreaOverview(areaId)
  const contributions = useAreaContributions(areaId, can('areas.contributions.read'))
  const monitoring = useAreaMonitoring(areaId, can('areas.monitoring.read'))
  const carbon = useAreaCarbon(areaId, can('areas.carbon.read'))
  const mutations = useAreaDetailMutations(areaId)
  const zones = useAreaZones(areaId)

  const profileForm = useForm<AreaProfileFormValues>({
    resolver: zodResolver(areaProfileSchema),
    defaultValues: EMPTY_PROFILE
  })

  const stratumForm = useForm<CarbonStratumFormValues>({
    resolver: zodResolver(carbonStratumSchema),
    defaultValues: EMPTY_STRATUM
  })

  const measurementForm = useForm<MeasurementFormValues>({
    resolver: zodResolver(measurementSchema),
    defaultValues: EMPTY_MEASUREMENT
  })

  useEffect(() => {
    setTab(0)
    setProfileFeedback(null)
    setCarbonFeedback(null)
    setMeasurementFeedback(null)
  }, [areaId])

  useEffect(() => {
    if (overview.data?.profile) {
      profileForm.reset(profileToForm(overview.data.profile))
    }
  }, [overview.data?.profile, profileForm])

  const summary = overview.data
  const carbonTotals = carbon.data?.totals

  const healthRows = useMemo(() => Object.entries(monitoring.data?.health ?? {}), [monitoring.data])
  const lifecycleRows = useMemo(() => Object.entries(monitoring.data?.lifecycle ?? {}), [monitoring.data])

  const openNewStratum = () => {
    stratumForm.reset(EMPTY_STRATUM)
    setStratumDialog('new')
  }

  const openEditStratum = (stratum: AreaCarbonStratum) => {
    stratumForm.reset(stratumToForm(stratum))
    setStratumDialog(stratum)
  }

  const openMeasurement = () => {
    measurementForm.reset({ ...EMPTY_MEASUREMENT, tree_id: trees[0]?.id ?? '' })
    setMeasurementOpen(true)
  }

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

  const submitStratum = stratumForm.handleSubmit(async values => {
    setCarbonFeedback(null)
    const input: Record<string, unknown> = {
      name: textOrNull(values.name),
      stratum_area_ha: Number(values.stratum_area_ha),
      sample_plot_area_ha: Number(values.sample_plot_area_ha),
      population_n: numberOrNull(values.population_n),
      sample_n: numberOrNull(values.sample_n),
      t_student: numberOrNull(values.t_student),
      mean_carbon_stock: numberOrNull(values.mean_carbon_stock),
      standard_deviation: numberOrNull(values.standard_deviation),
      standard_error: numberOrNull(values.standard_error),
      ci95_mean: numberOrNull(values.ci95_mean),
      total_carbon_stock: numberOrNull(values.total_carbon_stock),
      ci95_total: numberOrNull(values.ci95_total),
      sampling_error_pct: numberOrNull(values.sampling_error_pct),
      cv_ton: numberOrNull(values.cv_ton),
      ton_c: numberOrNull(values.ton_c),
      ton_c_ha: numberOrNull(values.ton_c_ha),
      ton_co2eq_ha: numberOrNull(values.ton_co2eq_ha)
    }

    try {
      if (stratumDialog === 'new') {
        await mutations.createStratum.mutateAsync({ code: values.code.trim(), ...input })
      } else if (stratumDialog) {
        await mutations.updateStratum.mutateAsync({ stratumId: stratumDialog.id, input })
      }
      setStratumDialog(null)
      setCarbonFeedback('Data stratum karbon berhasil disimpan.')
    } catch (error) {
      setCarbonFeedback(areaError(error))
    }
  })

  const submitMeasurement = measurementForm.handleSubmit(async values => {
    setMeasurementFeedback(null)
    try {
      await mutations.createMeasurement.mutateAsync({
        tree_id: values.tree_id,
        ...(values.measured_at ? { measured_at: new Date(values.measured_at).toISOString() } : {}),
        height_m: numberOrUndefined(values.height_m),
        dbh_cm: numberOrUndefined(values.dbh_cm),
        health_status: values.health_status || null,
        fertilized: values.fertilized,
        watered: values.watered,
        photo_url: textOrNull(values.photo_url),
        notes: textOrNull(values.notes)
      })
      setMeasurementOpen(false)
      setMeasurementFeedback('Pengukuran pohon berhasil disimpan.')
    } catch (error) {
      setMeasurementFeedback(areaError(error))
    }
  })

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', px: { xs: 0, sm: 2 } }}>
        <Tabs value={tab} onChange={(_, value: number) => setTab(value)} variant='scrollable' allowScrollButtonsMobile>
          <Tab label='Ringkasan' />
          <Tab label='Profil & Dokumen' />
          <Tab label='Monitoring' />
          <Tab label='Karbon' />
          <Tab label='Kontribusi' />
          <Tab label='Zona' />
        </Tabs>
      </Box>

      <Box sx={{ p: { xs: 0, sm: 3 }, minHeight: 420 }}>
        {overview.isError && <Alert severity='error' sx={{ mb: 2 }}>{areaError(overview.error)}</Alert>}

        {tab === 0 && (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1.65fr) minmax(300px, 1fr)' },
              gap: 3,
              alignItems: 'start'
            }}
          >
            <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden', width: '100%' }}>
              {mapError && (
                <Alert severity='error' sx={{ m: 2 }}>
                  {mapError}
                </Alert>
              )}
              {area && (
                <AreaBoundaryMap
                  areas={[area]}
                  selectedId={area.id}
                  editing={editingMap}
                  disabled={mapDisabled}
                  draft={mapDraft}
                  onChange={onMapChange}
                  onDrawingChange={onDrawingChange}
                  onError={setMapError}
                  onImport={onMapImport}
                  onSave={onSaveMap}
                  onCancel={onCancelMap}
                  onSelect={() => undefined}
                  trees={trees.filter(tree => tree.areaId === area.id)}
                  placingTree={placingTree}
                  canRegisterTree={canRegisterTree}
                  onRegisterTree={onRegisterTree}
                  onCancelTree={onCancelTree}
                  onPickTree={onPickTree}
                  onEditTree={onEditTree}
                  zones={zones.data ?? []}
                  height={440}
                />
              )}
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
              {area && (
                <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 2 }}>
                  <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 1.5 }}>
                    Informasi Kawasan
                  </Typography>
                  <Stack spacing={1}>
                    <Stack direction='row' justifyContent='space-between' alignItems='center' gap={2}>
                      <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 600 }}>
                        Pengelola
                      </Typography>
                      <Typography variant='body2' sx={{ fontWeight: 600, textAlign: 'right' }}>
                        {area.organization?.name || '-'}
                      </Typography>
                    </Stack>
                    <Stack direction='row' justifyContent='space-between' alignItems='center' gap={2}>
                      <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 600 }}>
                        Legalitas
                      </Typography>
                      <Chip
                        size='small'
                        label={
                          area.legalStatus === 'verified'
                            ? 'Terverifikasi'
                            : area.legalStatus === 'rejected'
                              ? 'Ditolak'
                              : 'Menunggu'
                        }
                        color={
                          area.legalStatus === 'verified'
                            ? 'success'
                            : area.legalStatus === 'rejected'
                              ? 'error'
                              : 'default'
                        }
                        sx={{ fontWeight: 600 }}
                      />
                    </Stack>
                    <Stack direction='row' justifyContent='space-between' alignItems='center' gap={2}>
                      <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 600 }}>
                        Publikasi
                      </Typography>
                      <Chip
                        size='small'
                        label={area.publicationStatus === 'PUBLISHED' ? 'Dipublikasikan' : 'Draft'}
                        color={area.publicationStatus === 'PUBLISHED' ? 'success' : 'default'}
                        sx={{ fontWeight: 600 }}
                      />
                    </Stack>
                    <Stack direction='row' justifyContent='space-between' alignItems='center' gap={2}>
                      <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 600 }}>
                        Luas Kawasan
                      </Typography>
                      <Typography variant='body2' sx={{ fontWeight: 600 }}>
                        {formatHectares(area.hectares)}
                      </Typography>
                    </Stack>
                    <Stack direction='row' justifyContent='space-between' alignItems='center' gap={2}>
                      <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 600 }}>
                        Jumlah Pohon
                      </Typography>
                      <Typography variant='body2' sx={{ fontWeight: 600 }}>
                        {area._count?.trees ?? 0} pohon
                      </Typography>
                    </Stack>
                  </Stack>
                </Box>
              )}
              {area && <AreaAdoptionPricing area={area} />}
              {overview.isPending ? (
                <Box sx={{ py: 8, textAlign: 'center', border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                  <CircularProgress size={28} />
                </Box>
              ) : summary ? (
                <>
                  <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                    <StatCard label='Total Pohon' value={summary.threat.total_trees} />
                    <StatCard
                      label='Pohon Native'
                      value={summary.threat.native_trees}
                      hint={`${summary.threat.red_list_percent ?? 0}% redlist`}
                    />
                    <StatCard label='Credit Tier' value={summary.threat.credit_tier ?? '—'} />
                    <StatCard label='Conservation Score' value={summary.threat.conservation_score ?? '—'} />
                  </Box>
                  <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                    <StatCard
                      label='Total Donasi Adopter'
                      value={`Rp ${summary.contributions.total_amount.toLocaleString('id-ID')}`}
                      hint={`${summary.contributions.adopter_count} adopter`}
                    />
                    <StatCard
                      label='Rata-rata Tinggi'
                      value={
                        summary.monitoring.average_height_m === null
                          ? '—'
                          : `${summary.monitoring.average_height_m} m`
                      }
                    />
                    <StatCard
                      label='Rata-rata Diameter'
                      value={
                        summary.monitoring.average_dbh_cm === null
                          ? '—'
                          : `${summary.monitoring.average_dbh_cm} cm`
                      }
                    />
                    <StatCard
                      label='Cadangan Karbon'
                      value={carbonTotals ? `${carbonTotals.total_ton_c} Ton C` : '—'}
                      hint={carbonTotals ? `${carbonTotals.total_ton_co2eq} Ton CO2eq` : undefined}
                    />
                  </Box>
                </>
              ) : (
                <Empty message='Belum ada ringkasan kawasan.' />
              )}
            </Box>

            {summary && (
              <Box
                sx={{
                  gridColumn: { xs: 'auto', lg: '1 / -1' },
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                  gap: 2
                }}
              >
                <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 2 }}>
                  <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 1 }}>
                    Status & Dokumen
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    <Chip size='small' label={`Legal: ${summary.area.legal_status}`} />
                    <Chip size='small' label={`Publikasi: ${summary.area.publication_status}`} />
                    <Chip size='small' label={`RKA: ${summary.profile.rka_document_status ?? 'Belum ada'}`} />
                  </Box>
                  {summary.profile.rka_certificate_no && (
                    <Typography variant='body2' sx={{ mt: 1.5 }}>
                      Sertifikat RKA: {summary.profile.rka_certificate_no}
                    </Typography>
                  )}
                  {summary.profile.mitigation_start_date && (
                    <Typography variant='body2'>
                      Mulai mitigasi: {summary.profile.mitigation_start_date.slice(0, 10)}
                    </Typography>
                  )}
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 2 }}>
                    {canReview && area?.legalStatus !== 'verified' && (
                      <Button size='small' variant='outlined' disabled={pending} onClick={() => onReviewLegal('verified')}>
                        Verifikasi Legalitas
                      </Button>
                    )}
                    {canReview && area?.legalStatus === 'verified' && (
                      <Button size='small' color='warning' variant='outlined' disabled={pending} onClick={() => onReviewLegal('pending')}>
                        Batalkan Verifikasi
                      </Button>
                    )}
                    {canPublish && area?.publicationStatus !== 'PUBLISHED' && (
                      <Button
                        size='small'
                        variant='contained'
                        disabled={
                          pending ||
                          !area?.boundaries_geojson ||
                          area?.legalStatus !== 'verified' ||
                          !((area?.documents?.length ?? 0) + (area?.legalDocUrls?.length ?? 0))
                        }
                        onClick={onPublish}
                      >
                        Publikasikan Kawasan
                      </Button>
                    )}
                  </Box>
                </Box>

                <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 2 }}>
                  <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 1 }}>
                    Perawatan & Perlindungan
                  </Typography>
                  <Typography variant='body2'>
                    Frekuensi perawatan: {summary.profile.maintenance_frequency ?? 'Belum diisi'}
                  </Typography>
                  <Typography variant='body2'>
                    Masyarakat lokal: {summary.profile.local_community_count ?? 0} orang
                  </Typography>
                  <Typography variant='body2'>
                    Air: {summary.profile.water_tank_count ?? 0} tendon · {summary.profile.water_tank_capacity_m3 ?? 0} m³
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                    <Chip size='small' color={summary.profile.fire_extinguishers ? 'success' : 'default'} label='APAR' />
                    <Chip size='small' color={summary.profile.conventional_firebreak ? 'success' : 'default'} label='Sekat bakar' />
                    <Chip size='small' color={summary.profile.fire_prevention_tech ? 'success' : 'default'} label='Teknologi pencegahan' />
                  </Box>
                </Box>
              </Box>
            )}
          </Box>
        )}

        {tab === 1 && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {profileFeedback && (
              <Alert severity={profileFeedback.includes('berhasil') ? 'success' : 'error'}>{profileFeedback}</Alert>
            )}
            {overview.isPending ? (
              <Box sx={{ py: 8, textAlign: 'center' }}>
                <CircularProgress size={28} />
              </Box>
            ) : overview.data ? (
              <>
                <Box component='form' onSubmit={submitProfile} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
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
                  <TextField label='Jumlah Tendon Air' type='number' {...profileForm.register('water_tank_count')} fullWidth />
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
                          control={<Checkbox checked={field.value} onChange={(_, checked) => field.onChange(checked)} />}
                          label='APAR'
                        />
                      )}
                    />
                    <Controller
                      name='conventional_firebreak'
                      control={profileForm.control}
                      render={({ field }) => (
                        <FormControlLabel
                          control={<Checkbox checked={field.value} onChange={(_, checked) => field.onChange(checked)} />}
                          label='Sekat bakar'
                        />
                      )}
                    />
                    <Controller
                      name='fire_prevention_tech'
                      control={profileForm.control}
                      render={({ field }) => (
                        <FormControlLabel
                          control={<Checkbox checked={field.value} onChange={(_, checked) => field.onChange(checked)} />}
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
                    <Can permission='areas.profile.update'>
                      <Button type='submit' variant='contained' disabled={mutations.updateProfile.isPending}>
                        Simpan Profil
                      </Button>
                    </Can>
                  </Box>
                </Box>

                <Box>
                  <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 1 }}>
                    Dokumen Kawasan
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {area?.documents?.map(document => (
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
                    {area?.legalDocUrls?.map((url, index) => (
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
                    {!area?.documents?.length && !area?.legalDocUrls?.length && (
                      <Typography variant='body2' color='text.secondary'>
                        Belum ada dokumen kawasan.
                      </Typography>
                    )}
                    {can('areas.documents.manage') && onUploadDocument && area && (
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
                          PDF/JPG/PNG maksimal 5 MB. Mengubah dokumen legal akan menurunkan status publikasi ke draft
                          sampai ditinjau dan dipublikasikan ulang.
                        </Typography>
                      </Box>
                    )}
                  </Box>
                  {canPublish && area?.publicationStatus !== 'PUBLISHED' && (
                    <Typography variant='caption' color='text.secondary' display='block' sx={{ mt: 1 }}>
                      {!area?.boundaries_geojson
                        ? 'Belum dapat dipublikasikan: batas kawasan belum dibuat.'
                        : area?.legalStatus !== 'verified'
                          ? 'Belum dapat dipublikasikan: legalitas kawasan belum diverifikasi.'
                          : !((area?.documents?.length ?? 0) + (area?.legalDocUrls?.length ?? 0))
                            ? 'Belum dapat dipublikasikan: belum ada dokumen legal tersimpan.'
                            : ''}
                    </Typography>
                  )}
                </Box>
              </>
            ) : (
              <Empty message='Profil kawasan belum tersedia.' />
            )}
          </Box>
        )}

        {tab === 2 && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {measurementFeedback && (
              <Alert severity={measurementFeedback.includes('berhasil') ? 'success' : 'error'}>{measurementFeedback}</Alert>
            )}
            {monitoring.isError && <Alert severity='error'>{areaError(monitoring.error)}</Alert>}
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 2 }}>
              <StatCard label='Total Pohon' value={monitoring.data?.total_trees ?? '—'} />
              <StatCard label='Sudah Diukur' value={monitoring.data?.measured_trees ?? '—'} />
              <StatCard label='Punya Foto' value={monitoring.data?.trees_with_photo ?? '—'} />
              <StatCard
                label='Rata-rata Tinggi'
                value={monitoring.data?.average_height_m === null || monitoring.data?.average_height_m === undefined ? '—' : `${monitoring.data.average_height_m} m`}
              />
            </Box>

            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {healthRows.map(([status, count]) => (
                <Chip key={status} label={`${status}: ${count}`} size='small' />
              ))}
              {lifecycleRows.map(([status, count]) => (
                <Chip key={status} label={`${status}: ${count}`} size='small' variant='outlined' />
              ))}
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
              <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
                Riwayat Pengukuran
              </Typography>
              <Can permission='areas.measurements.create'>
                <Button variant='contained' size='small' onClick={openMeasurement} disabled={trees.length === 0}>
                  + Catat Pengukuran
                </Button>
              </Can>
            </Box>

            {areaId && can('areas.measurements.read') && <MeasurementHistory key={areaId} areaId={areaId} trees={trees} />}
          </Box>
        )}

        {tab === 3 && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {carbonFeedback && (
              <Alert severity={carbonFeedback.includes('berhasil') ? 'success' : 'error'}>{carbonFeedback}</Alert>
            )}
            {carbon.isError && <Alert severity='error'>{areaError(carbon.error)}</Alert>}
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 2 }}>
              <StatCard label='Luas Stratum' value={carbonTotals ? `${carbonTotals.total_area_ha} ha` : '—'} />
              <StatCard label='Total Ton C' value={carbonTotals?.total_ton_c ?? '—'} />
              <StatCard label='Total Ton CO2eq' value={carbonTotals?.total_ton_co2eq ?? '—'} />
              <StatCard label='Ton C / Ha' value={carbonTotals?.weighted_ton_c_ha ?? '—'} />
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
              <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
                Strata Karbon
              </Typography>
              <Can permission='areas.carbon.manage'>
                <Button variant='contained' size='small' onClick={openNewStratum}>
                  + Tambah Stratum
                </Button>
              </Can>
            </Box>

            {carbon.isPending ? (
              <Box sx={{ py: 6, textAlign: 'center' }}>
                <CircularProgress size={24} />
              </Box>
            ) : !carbon.data?.strata.length ? (
              <Empty message='Belum ada stratum karbon.' />
            ) : (
              <TableContainer>
                <Table size='small'>
                  <TableHead>
                    <TableRow>
                      <TableCell>Kode</TableCell>
                      <TableCell>Nama</TableCell>
                      <TableCell align='right'>Luas (ha)</TableCell>
                      <TableCell align='right'>Plot (ha)</TableCell>
                      <TableCell align='right'>Ton C</TableCell>
                      <TableCell align='right'>CO2eq/ha</TableCell>
                      <TableCell align='right'>Sampling Error</TableCell>
                      <TableCell align='right'>Aksi</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {carbon.data.strata.map(stratum => (
                      <TableRow key={stratum.id}>
                        <TableCell>{stratum.code}</TableCell>
                        <TableCell>{stratum.name ?? '—'}</TableCell>
                        <TableCell align='right'>{stratum.stratum_area_ha ?? '—'}</TableCell>
                        <TableCell align='right'>{stratum.sample_plot_area_ha ?? '—'}</TableCell>
                        <TableCell align='right'>{stratum.ton_c ?? '—'}</TableCell>
                        <TableCell align='right'>{stratum.ton_co2eq_ha ?? '—'}</TableCell>
                        <TableCell align='right'>{stratum.sampling_error_pct ?? '—'}%</TableCell>
                        <TableCell align='right'>
                          <Can permission='areas.carbon.manage'>
                            <IconButton size='small' onClick={() => openEditStratum(stratum)} aria-label='Edit stratum'>
                              <i className='ri-edit-line' />
                            </IconButton>
                            <IconButton
                              size='small'
                              color='error'
                              aria-label='Hapus stratum'
                              onClick={() => {
                                if (window.confirm(`Hapus stratum ${stratum.code}?`)) {
                                  void mutations.deleteStratum.mutateAsync(stratum.id)
                                }
                              }}
                            >
                              <i className='ri-delete-bin-line' />
                            </IconButton>
                          </Can>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        )}

        {tab === 4 && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {contributions.isError && <Alert severity='error'>{areaError(contributions.error)}</Alert>}
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2 }}>
              <StatCard
                label='Total Donasi'
                value={`Rp ${(contributions.data?.total_amount ?? 0).toLocaleString('id-ID')}`}
              />
              <StatCard label='Adopter' value={contributions.data?.adopter_count ?? 0} />
              <StatCard label='Sponsor' value={contributions.data?.sponsor_count ?? 0} />
            </Box>

            {contributions.isPending ? (
              <Box sx={{ py: 6, textAlign: 'center' }}>
                <CircularProgress size={24} />
              </Box>
            ) : (
              <>
                <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
                  Daftar Adopter
                </Typography>
                {!contributions.data?.adopters.length ? (
                  <Empty message='Belum ada kontribusi adopter.' />
                ) : (
                  <TableContainer>
                    <Table size='small'>
                      <TableHead>
                        <TableRow>
                          <TableCell>Nama</TableCell>
                          <TableCell>Email</TableCell>
                          <TableCell align='right'>Order</TableCell>
                          <TableCell align='right'>Total Donasi</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {contributions.data.adopters.map(adopter => (
                          <TableRow key={adopter.id}>
                            <TableCell>{adopter.name}</TableCell>
                            <TableCell>{adopter.email}</TableCell>
                            <TableCell align='right'>{adopter.orders}</TableCell>
                            <TableCell align='right'>Rp {adopter.total_amount.toLocaleString('id-ID')}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}

                {Boolean(contributions.data?.sponsors.length) && (
                  <>
                    <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
                      Sponsor Organisasi
                    </Typography>
                    <TableContainer>
                      <Table size='small'>
                        <TableHead>
                          <TableRow>
                            <TableCell>Organisasi</TableCell>
                            <TableCell align='right'>Order</TableCell>
                            <TableCell align='right'>Total Donasi</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {contributions.data?.sponsors.map(sponsor => (
                            <TableRow key={sponsor.id}>
                              <TableCell>{sponsor.name}</TableCell>
                              <TableCell align='right'>{sponsor.orders}</TableCell>
                              <TableCell align='right'>Rp {sponsor.total_amount.toLocaleString('id-ID')}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </>
                )}
              </>
            )}
          </Box>
        )}

        {tab === 5 && area && <AreaZonesPanel areaId={area.id} />}
      </Box>

      <Dialog open={stratumDialog !== null} onClose={() => setStratumDialog(null)} maxWidth='sm' fullWidth>
        <DialogTitle>{stratumDialog === 'new' ? 'Tambah Stratum Karbon' : 'Ubah Stratum Karbon'}</DialogTitle>
        <DialogContent dividers>
          <Box
            component='form'
            onSubmit={submitStratum}
            sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}
          >
            <TextField
              label='Kode Stratum'
              {...stratumForm.register('code')}
              disabled={stratumDialog !== 'new'}
              error={Boolean(stratumForm.formState.errors.code)}
              helperText={stratumForm.formState.errors.code?.message}
              fullWidth
            />
            <TextField label='Nama' {...stratumForm.register('name')} fullWidth />
            <TextField
              label='Luas Stratum (ha)'
              type='number'
              {...stratumForm.register('stratum_area_ha')}
              error={Boolean(stratumForm.formState.errors.stratum_area_ha)}
              helperText={stratumForm.formState.errors.stratum_area_ha?.message}
              fullWidth
            />
            <TextField
              label='Luas Plot Sampel (ha)'
              type='number'
              {...stratumForm.register('sample_plot_area_ha')}
              error={Boolean(stratumForm.formState.errors.sample_plot_area_ha)}
              helperText={stratumForm.formState.errors.sample_plot_area_ha?.message}
              fullWidth
            />
            <TextField label='Populasi (N)' type='number' {...stratumForm.register('population_n')} fullWidth />
            <TextField label='Sampel (n)' type='number' {...stratumForm.register('sample_n')} fullWidth />
            <TextField label='t-student' type='number' {...stratumForm.register('t_student')} fullWidth />
            <TextField label='Mean Carbon Stock' type='number' {...stratumForm.register('mean_carbon_stock')} fullWidth />
            <TextField label='Standar Deviasi' type='number' {...stratumForm.register('standard_deviation')} fullWidth />
            <TextField label='Standar Error' type='number' {...stratumForm.register('standard_error')} fullWidth />
            <TextField label='CI95 Mean' type='number' {...stratumForm.register('ci95_mean')} fullWidth />
            <TextField label='Total Carbon Stock' type='number' {...stratumForm.register('total_carbon_stock')} fullWidth />
            <TextField label='CI95 Total' type='number' {...stratumForm.register('ci95_total')} fullWidth />
            <TextField label='Sampling Error (%)' type='number' {...stratumForm.register('sampling_error_pct')} fullWidth />
            <TextField label='CV (Ton)' type='number' {...stratumForm.register('cv_ton')} fullWidth />
            <TextField label='Ton C' type='number' {...stratumForm.register('ton_c')} fullWidth />
            <TextField label='Ton C / Ha' type='number' {...stratumForm.register('ton_c_ha')} fullWidth />
            <TextField label='Ton CO2eq / Ha' type='number' {...stratumForm.register('ton_co2eq_ha')} fullWidth />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStratumDialog(null)}>Batal</Button>
          <Button
            variant='contained'
            onClick={() => void submitStratum()}
            disabled={mutations.createStratum.isPending || mutations.updateStratum.isPending}
          >
            Simpan
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={measurementOpen} onClose={() => setMeasurementOpen(false)} maxWidth='sm' fullWidth>
        <DialogTitle>Catat Pengukuran Pohon</DialogTitle>
        <DialogContent dividers>
          <Box
            component='form'
            onSubmit={submitMeasurement}
            sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}
          >
            <Controller
              name='tree_id'
              control={measurementForm.control}
              render={({ field }) => (
                <TextField {...field} select label='Pohon' required fullWidth>
                  {trees.map(tree => (
                    <MenuItem key={tree.id} value={tree.id}>
                      {tree.treeCode} — {tree.species.localName}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
            <TextField
              label='Tanggal Ukur'
              type='date'
              {...measurementForm.register('measured_at')}
              slotProps={{ inputLabel: { shrink: true } }}
              fullWidth
            />
            <TextField label='Tinggi (m)' type='number' {...measurementForm.register('height_m')} fullWidth />
            <TextField label='Diameter (cm)' type='number' {...measurementForm.register('dbh_cm')} fullWidth />
            <Controller
              name='health_status'
              control={measurementForm.control}
              render={({ field }) => (
                <TextField {...field} select label='Kondisi Pohon' fullWidth>
                  <MenuItem value=''>Tidak diisi</MenuItem>
                  {['UNASSESSED', 'HEALTHY', 'ATTENTION', 'UNHEALTHY', 'CRITICAL'].map(status => (
                    <MenuItem key={status} value={status}>
                      {status}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
            <TextField label='URL Foto' {...measurementForm.register('photo_url')} fullWidth />
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              <Controller
                name='fertilized'
                control={measurementForm.control}
                render={({ field }) => (
                  <FormControlLabel
                    control={<Checkbox checked={field.value} onChange={(_, checked) => field.onChange(checked)} />}
                    label='Pemupukan'
                  />
                )}
              />
              <Controller
                name='watered'
                control={measurementForm.control}
                render={({ field }) => (
                  <FormControlLabel
                    control={<Checkbox checked={field.value} onChange={(_, checked) => field.onChange(checked)} />}
                    label='Penyiraman'
                  />
                )}
              />
            </Box>
            <TextField
              label='Catatan'
              {...measurementForm.register('notes')}
              fullWidth
              multiline
              minRows={2}
              sx={{ gridColumn: { sm: '1 / -1' } }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMeasurementOpen(false)}>Batal</Button>
          <Button variant='contained' onClick={() => void submitMeasurement()} disabled={mutations.createMeasurement.isPending}>
            Simpan
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
