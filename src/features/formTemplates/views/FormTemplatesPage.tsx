'use client'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'

import CreateTemplateDialog from '../components/CreateTemplateDialog'
import FormTemplateCard from '../components/FormTemplateCard'
import TemplateJsonDialog from '../components/TemplateJsonDialog'
import { useFormTemplatesPage } from '../hooks/useFormTemplatesPage'

export default function FormTemplatesPage() {
  const page = useFormTemplatesPage()

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 5, maxWidth: '100%' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ flex: '1 1 320px' }}>
          <Typography variant='h5' sx={{ fontWeight: 700, color: 'text.primary' }}>
            Master Template Form Survei Lapangan
          </Typography>
          <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5 }}>
            Konfigurasi variabel input dinamis dan aturan kelengkapan foto bukti untuk kegiatan survei lapangan.
          </Typography>
        </Box>
        <Button
          variant='contained'
          startIcon={<i className='ri-add-line' />}
          onClick={page.openCreate}
          sx={{ bgcolor: '#176B4D', color: '#ffffff', textTransform: 'none', fontWeight: 600 }}
        >
          Buat Versi Template Baru
        </Button>
      </Box>

      {page.feedback && (
        <Alert severity={page.feedback.type} onClose={page.clearFeedback} sx={{ borderRadius: '12px' }}>
          {page.feedback.message}
        </Alert>
      )}

      {page.loading ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 8 }}>
          <CircularProgress size={34} sx={{ color: '#176B4D', mb: 2 }} />
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            Memuat skema form survei dari backend...
          </Typography>
        </Box>
      ) : page.error ? (
        <Alert severity='error' sx={{ borderRadius: '12px' }}>
          {page.error}
        </Alert>
      ) : page.rows.length === 0 ? (
        <Box
          sx={{
            py: 8,
            px: 3,
            textAlign: 'center',
            border: '1px dashed',
            borderColor: 'divider',
            borderRadius: '16px'
          }}
        >
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            Belum ada template form survei. Terbitkan versi template baru untuk memulai.
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={4}>
          {page.rows.map(template => (
            <Grid key={template.id} size={{ xs: 12, md: 4 }}>
              <FormTemplateCard template={template} onInspect={page.openTemplate} />
            </Grid>
          ))}
        </Grid>
      )}

      <TemplateJsonDialog template={page.selectedTemplate} onClose={page.closeTemplate} />

      <CreateTemplateDialog
        open={page.createOpen}
        form={page.form}
        submitting={page.submitting}
        onClose={page.closeCreate}
        onSubmit={page.submitForm}
      />
    </Box>
  )
}
