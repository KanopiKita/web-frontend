'use client'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'

import { useAccountSettingsPage } from '../hooks/useAccountSettingsPage'
import AccountAccessPanel from './AccountAccessPanel'
import AccountProfileCard from './AccountProfileCard'

const AccountSettingsPage = () => {
  const {
    profile,
    loading,
    error,
    feedback,
    form,
    capabilities,
    demoAccounts,
    demoSwitchEnabled,
    switchingEmail,
    isSaving,
    submitProfile,
    switchAccount,
    clearFeedback,
    retry
  } = useAccountSettingsPage()

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 5, maxWidth: '100%' }}>
      {profile?.active_role === 'SURVEYOR' && (
        <Alert severity='info'>
          Pekerjaan Surveyor dilakukan melalui Mobile App. Website hanya menyediakan profil akun.
        </Alert>
      )}
      {profile && !profile.active_role && (
        <Alert severity='info'>
          Akun umum Anda aktif, tetapi belum memiliki akses operasional. Alur pengajuan Pengelola Lahan akan tersedia
          pada tahap berikutnya.
        </Alert>
      )}
      <Box>
        <Typography variant='h5' sx={{ fontWeight: 700, color: 'text.primary' }}>
          Kelola Akun, Profil & Hak Akses
        </Typography>
        <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5 }}>
          Pengaturan informasi identitas pengguna, kata sandi, serta daftar hak akses peran Anda.
        </Typography>
      </Box>

      {feedback && (
        <Alert severity={feedback.type} onClose={clearFeedback} sx={{ borderRadius: '12px' }}>
          {feedback.message}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 6 }}>
          <CircularProgress size={30} sx={{ color: '#176B4D' }} />
          <Typography variant='body2'>Memuat profil pengguna dari backend...</Typography>
        </Box>
      ) : error ? (
        <Alert severity='error' action={<Button onClick={retry}>Coba lagi</Button>}>
          {error}
        </Alert>
      ) : profile ? (
        <Grid container spacing={5}>
          <Grid size={{ xs: 12, md: 7 }}>
            <AccountProfileCard profile={profile} form={form} onSubmit={submitProfile} isSaving={isSaving} />
          </Grid>

          <Grid size={{ xs: 12, md: 5 }}>
            <AccountAccessPanel
              demoSwitchEnabled={demoSwitchEnabled}
              accounts={demoAccounts}
              currentEmail={profile.email}
              switchingEmail={switchingEmail}
              onSwitch={switchAccount}
              capabilities={capabilities}
            />
          </Grid>
        </Grid>
      ) : null}
    </Box>
  )
}

export default AccountSettingsPage
