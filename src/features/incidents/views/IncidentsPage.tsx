'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'

import ToastAlert from '@/components/shared/ToastAlert'
import { PageHeader } from '@/components/ui'

import CreateIncidentDialog from '../components/CreateIncidentDialog'
import IncidentsTable from '../components/IncidentsTable'
import TriageIncidentDialog from '../components/TriageIncidentDialog'
import { useIncidentsPage } from '../hooks/useIncidentsPage'

const IncidentsPage = () => {
  const {
    rows,
    loading,
    error,
    feedback,
    createOpen,
    createForm,
    treeOptions,
    treeError,
    selectedIncident,
    surveyors,
    assigneeId,
    isCreating,
    isTriaging,
    openCreate,
    closeCreate,
    submitCreate,
    openTriage,
    closeTriage,
    changeAssignee,
    triage,
    clearFeedback
  } = useIncidentsPage()

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6, maxWidth: '100%' }}>
      <PageHeader
        title='Triage Insiden & Penggantian Pohon'
        description='Penanganan laporan pohon sakit/tumbang, penugasan inspeksi, dan penyelesaian insiden.'
        actions={
          <Button
            variant='contained'
            startIcon={<i className='ri-add-line' />}
            onClick={openCreate}
            sx={{
              bgcolor: '#D94B4B',
              color: '#ffffff',
              textTransform: 'none',
              fontWeight: 600,
              '&:hover': { bgcolor: '#B83838' }
            }}
          >
            Input Laporan Insiden
          </Button>
        }
      />

      <ToastAlert
        open={Boolean(feedback)}
        message={feedback?.message || ''}
        severity={feedback?.type || 'info'}
        onClose={clearFeedback}
      />

      <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0', maxWidth: '100%' }}>
        <CardHeader
          title={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Typography variant='h6' sx={{ fontWeight: 700 }}>
                Daftar Tiket Insiden
              </Typography>
              <Chip label={`${rows.length} Tiket`} size='small' color='error' sx={{ fontWeight: 600 }} />
            </Box>
          }
        />

        <IncidentsTable rows={rows} loading={loading} error={error} onTriage={openTriage} />
      </Card>

      <CreateIncidentDialog
        open={createOpen}
        onClose={closeCreate}
        form={createForm}
        treeOptions={treeOptions}
        treeError={treeError}
        onSubmit={submitCreate}
        isPending={isCreating}
      />

      <TriageIncidentDialog
        incident={selectedIncident}
        surveyors={surveyors}
        assigneeId={assigneeId}
        onAssigneeChange={changeAssignee}
        onClose={closeTriage}
        onTriage={triage}
        isPending={isTriaging}
      />
    </Box>
  )
}

export default IncidentsPage
