'use client'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'

import ToastAlert from '@/components/shared/ToastAlert'

import CalendarHeader from '../components/CalendarHeader'
import CreateScheduleDialog from '../components/CreateScheduleDialog'
import ScheduleCard from '../components/ScheduleCard'
import ScheduleDetailDialog from '../components/ScheduleDetailDialog'
import { useCalendarPage } from '../hooks/useCalendarPage'

export default function CalendarPage() {
  const page = useCalendarPage()

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6, maxWidth: '100%' }}>
      <CalendarHeader
        activeCount={page.scheduleItems.length}
        canCreate={page.canCreate}
        roleLabel={page.roleLabel}
        roleColor={page.roleColor}
        roleBgColor={page.roleBgColor}
        onCreate={page.openCreate}
        onExport={page.exportCsv}
      />

      <ToastAlert
        open={Boolean(page.feedback)}
        message={page.feedback?.message || ''}
        severity={page.feedback?.type || 'info'}
        onClose={page.clearFeedback}
      />

      {page.loading ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 8 }}>
          <CircularProgress size={36} sx={{ color: '#176B4D', mb: 2 }} />
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            Memuat jadwal penugasan dari backend...
          </Typography>
        </Box>
      ) : page.loadErrorMessage && page.scheduleItems.length === 0 ? (
        <Alert severity='error'>{page.loadErrorMessage}</Alert>
      ) : page.scheduleItems.length === 0 ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            Belum ada jadwal penugasan.
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={5} sx={{ width: '100%', m: 0 }}>
          {page.scheduleItems.map(item => (
            <Grid key={item.id} size={{ xs: 12, md: 4 }}>
              <ScheduleCard item={item} onOpenDetail={page.openDetail} />
            </Grid>
          ))}
        </Grid>
      )}

      <CreateScheduleDialog
        open={page.openModal}
        onClose={page.closeCreate}
        form={page.form}
        areaOptions={page.areaOptions}
        surveyorOptions={page.surveyorOptions}
        templateOptions={page.templateOptions}
        targetTreeOptions={page.targetTreeOptions}
        surveyorHint={page.surveyorHint}
        onSubmit={page.submitCreate}
        isPending={page.isSubmitting}
      />

      <ScheduleDetailDialog
        item={page.selectedItem}
        canStart={page.canStart}
        canCancel={page.canCancel}
        onClose={page.closeDetail}
        onStart={item => void page.start(item)}
        onCancel={(item, reason) => void page.cancel(item, reason)}
      />
    </Box>
  )
}
