'use client'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Typography from '@mui/material/Typography'

import ReviewBatchDialog from '../components/ReviewBatchDialog'
import SurveyTreeDetailDialog from '../components/SurveyTreeDetailDialog'
import SurveysBatchTable from '../components/SurveysBatchTable'
import SurveysKanbanBoard from '../components/SurveysKanbanBoard'
import { useSurveysPage } from '../hooks/useSurveysPage'
import { isPendingReviewStatus } from '../lib'

const SurveysPage = () => {
  const {
    viewMode,
    surveys,
    pending,
    revisions,
    approved,
    attentionTrees,
    eligibleTrees,
    incidents,
    loading,
    error,
    feedback,
    selectedBatch,
    selectedTree,
    reviewNotes,
    submitting,
    changeViewMode,
    sync,
    openReview,
    closeReview,
    openTreeDetail,
    closeTreeDetail,
    changeReviewNotes,
    decide,
    clearFeedback
  } = useSurveysPage()

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 5, maxWidth: '100%' }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2
        }}
      >
        <Box sx={{ flex: '1 1 300px', minWidth: 0 }}>
          <Typography variant='h5' sx={{ fontWeight: 700, color: 'text.primary' }}>
            Review Survei Lapangan & Board Kanban Operasional
          </Typography>
          <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5 }}>
            Manajemen antrean review hasil survei lapangan, verifikasi ulang, kelayakan adopsi, dan
            penanganan insiden pohon.
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant={viewMode === 'kanban' ? 'contained' : 'outlined'}
            size='small'
            startIcon={<i className='ri-kanban-view' />}
            onClick={() => changeViewMode('kanban')}
            sx={{
              bgcolor: viewMode === 'kanban' ? '#176B4D' : 'transparent',
              color: viewMode === 'kanban' ? '#ffffff' : '#176B4D',
              borderColor: '#176B4D',
              fontWeight: 600
            }}
          >
            Kanban Board (4 Kolom)
          </Button>
          <Button
            variant={viewMode === 'table' ? 'contained' : 'outlined'}
            size='small'
            startIcon={<i className='ri-table-line' />}
            onClick={() => changeViewMode('table')}
            sx={{
              bgcolor: viewMode === 'table' ? '#176B4D' : 'transparent',
              color: viewMode === 'table' ? '#ffffff' : '#176B4D',
              borderColor: '#176B4D',
              fontWeight: 600
            }}
          >
            Tabel Batch
          </Button>
          <Button
            variant='outlined'
            size='small'
            startIcon={<i className='ri-refresh-line' />}
            onClick={sync}
            sx={{ borderColor: '#DFE7E0', color: 'text.secondary', fontWeight: 600 }}
          >
            Sync
          </Button>
        </Box>
      </Box>

      {feedback && (
        <Alert severity={feedback.type} onClose={clearFeedback} sx={{ borderRadius: '12px' }}>
          {feedback.message}
        </Alert>
      )}

      {error && (
        <Alert severity='error' sx={{ borderRadius: '12px' }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 8 }}>
          <CircularProgress size={34} sx={{ color: '#176B4D', mb: 2 }} />
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            Memuat board kanban & antrean survei dari backend...
          </Typography>
        </Box>
      ) : viewMode === 'kanban' ? (
        <SurveysKanbanBoard
          pending={pending}
          revisions={revisions}
          approved={approved}
          attentionTrees={attentionTrees}
          eligibleTrees={eligibleTrees}
          incidents={incidents}
          onReview={submission => openReview(submission)}
          onOpenTreeDetail={tree => openTreeDetail(tree)}
        />
      ) : (
        <SurveysBatchTable
          surveys={surveys}
          onReview={submission => openReview(submission, true)}
        />
      )}

      <ReviewBatchDialog
        batch={selectedBatch}
        reviewable={selectedBatch ? isPendingReviewStatus(selectedBatch.reviewStatus) : false}
        notes={reviewNotes}
        submitting={submitting}
        onNotesChange={changeReviewNotes}
        onClose={closeReview}
        onDecision={decide}
      />

      <SurveyTreeDetailDialog tree={selectedTree} onClose={closeTreeDetail} />
    </Box>
  )
}

export default SurveysPage
