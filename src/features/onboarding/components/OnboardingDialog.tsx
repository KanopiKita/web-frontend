'use client'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import Step from '@mui/material/Step'
import StepLabel from '@mui/material/StepLabel'
import Stepper from '@mui/material/Stepper'
import Typography from '@mui/material/Typography'

import BasicInfoStep from './BasicInfoStep'
import DocumentsStep from './DocumentsStep'
import RoleStep from './RoleStep'
import StatusStep from './StatusStep'
import WelcomeStep from './WelcomeStep'
import { useOnboardingDialog } from '../hooks/useOnboardingDialog'
import type { OnboardingDialogProps, OnboardingStep } from '../types'

const STEP_LABELS: Record<OnboardingStep, string> = {
  role: 'Peran',
  info: 'Informasi',
  documents: 'Dokumen',
  status: 'Verifikasi',
  welcome: 'Selesai'
}

const OnboardingDialog = ({ open, onClose }: OnboardingDialogProps) => {
  const {
    application,
    step,
    steps,
    activeStep,
    form,
    role,
    adopterKind,
    accountType,
    roleError,
    errorMessage,
    documentValues,
    documentErrors,
    documentUploads,
    documentUploadErrors,
    uploadingKind,
    requirements,
    requirementsLoading,
    requirementsError,
    isSaving,
    isSubmitting,
    isRefreshing,
    selectRole,
    changeAdopterKind,
    changeDocument,
    uploadDocument,
    removeDocumentUpload,
    goNext,
    goBack,
    refreshStatus,
    continueFromStatus,
    revise,
    finish
  } = useOnboardingDialog(onClose)

  const busy = isSaving || isSubmitting || requirementsLoading

  const primaryLabel =
    step === 'documents'
      ? 'Kirim Pengajuan'
      : 'Lanjut'

  const handlePrimary = () => {
    if (step === 'status') {
      continueFromStatus()

      return
    }

    void goNext()
  }

  const showPrimary = step !== 'status' || application?.status === 'APPROVED'

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={false}
      fullWidth
      slotProps={{
        paper: {
          sx: {
            width: '100%',
            maxWidth: 1024,
            borderRadius: '18px'
          }
        }
      }}
    >
      <DialogTitle component='div' sx={{ p: 0 }}>
        <Box sx={{ px: 3, pt: 3, pb: 2, display: 'flex', alignItems: 'flex-start', gap: 2 }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant='h5' component='span' sx={{ fontWeight: 700, display: 'block' }}>
              Lengkapi Informasi Akun
            </Typography>
            <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5 }}>
              Selesaikan onboarding untuk membuka seluruh fitur sesuai peran Anda.
            </Typography>
          </Box>
          <IconButton onClick={onClose} aria-label='Tutup onboarding'>
            <i className='ri-close-line' />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent dividers sx={{ px: 3, py: 3 }}>
        <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
          {steps.map(item => (
            <Step key={item}>
              <StepLabel>{STEP_LABELS[item]}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {errorMessage && (
          <Alert severity='error' sx={{ mb: 2 }}>
            {errorMessage}
          </Alert>
        )}

        {requirementsError && step === 'documents' && (
          <Alert severity='warning' sx={{ mb: 2 }}>
            {requirementsError}
          </Alert>
        )}

        {!application ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            {step === 'role' && (
              <RoleStep value={role} error={roleError || undefined} onChange={selectRole} />
            )}

            {step === 'info' && role && (
              <BasicInfoStep
                form={form}
                role={role}
                adopterKind={adopterKind}
                accountType={accountType}
                onAdopterKindChange={changeAdopterKind}
              />
            )}

            {step === 'documents' && (
              <DocumentsStep
                requirements={requirements}
                values={documentValues}
                errors={documentErrors}
                uploads={documentUploads}
                uploadErrors={documentUploadErrors}
                uploadingKind={uploadingKind}
                onChange={changeDocument}
                onUpload={uploadDocument}
                onRemoveUpload={removeDocumentUpload}
              />
            )}

            {step === 'status' && (
              <StatusStep
                application={application}
                onRefresh={() => void refreshStatus()}
                onRevise={revise}
                onContinue={continueFromStatus}
                isRefreshing={isRefreshing}
              />
            )}

            {step === 'welcome' && (
              <WelcomeStep application={application} onFinish={finish} />
            )}
          </>
        )}
      </DialogContent>

      {step !== 'welcome' && (
        <DialogActions sx={{ p: 3, gap: 1 }}>
        <Button onClick={onClose} sx={{ textTransform: 'none', color: 'text.secondary' }}>
          Nanti Saja
        </Button>

        {(step === 'info' || step === 'documents') && (
          <Button onClick={goBack} disabled={busy} sx={{ textTransform: 'none' }}>
            Kembali
          </Button>
        )}

        {showPrimary && (
          <Button
            variant='contained'
            onClick={handlePrimary}
            disabled={busy}
            sx={{ bgcolor: '#176B4D', textTransform: 'none', fontWeight: 600 }}
          >
            {isSaving || isSubmitting ? 'Memproses...' : primaryLabel}
          </Button>
        )}
        </DialogActions>
      )}
    </Dialog>
  )
}

export default OnboardingDialog
