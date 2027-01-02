'use client'

import { Controller } from 'react-hook-form'

import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import Link from '@components/Link'

import type { LoginFormProps } from '../types'

const LoginForm = ({
  form,
  onSubmit,
  isPending,
  errorMessage,
  showPassword,
  togglePassword
}: LoginFormProps) => {
  const {
    register,
    control,
    formState: { errors }
  } = form

  return (
    <>
      <div>
        <Typography variant='h4' sx={{ fontWeight: 700, color: '#17251E' }}>
          Masuk ke Kanopi Kita
        </Typography>
        <Typography className='mbs-1' sx={{ color: '#66756D' }}>
          Gunakan akun yang terdaftar. Hak akses mengikuti peran akun Anda.
        </Typography>
      </div>

      <form noValidate onSubmit={onSubmit} className='flex flex-col gap-5'>
        {errorMessage && (
          <Alert severity='error' sx={{ borderRadius: '8px' }}>
            {errorMessage}
          </Alert>
        )}

        <TextField
          autoFocus
          fullWidth
          size='small'
          type='email'
          label='Email'
          placeholder='nama@organisasi.or.id'
          autoComplete='email'
          slotProps={{ htmlInput: { inputMode: 'email' } }}
          error={Boolean(errors.email)}
          helperText={errors.email?.message}
          sx={{
            '& .MuiOutlinedInput-root': { minHeight: 52, borderRadius: '10px' },
            '& .MuiOutlinedInput-input': { paddingTop: '13px', paddingBottom: '13px' }
          }}
          {...register('email')}
        />

        <TextField
          fullWidth
          size='small'
          label='Kata Sandi'
          type={showPassword ? 'text' : 'password'}
          autoComplete='current-password'
          error={Boolean(errors.password)}
          helperText={errors.password?.message}
          slotProps={{
            input: {
              endAdornment: (
                <InputAdornment position='end'>
                  <IconButton
                    size='small'
                    edge='end'
                    onClick={togglePassword}
                    onMouseDown={event => event.preventDefault()}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  >
                    <i className={showPassword ? 'ri-eye-off-line' : 'ri-eye-line'} />
                  </IconButton>
                </InputAdornment>
              )
            }
          }}
          sx={{
            '& .MuiOutlinedInput-root': { minHeight: 52, borderRadius: '10px' },
            '& .MuiOutlinedInput-input': { paddingTop: '13px', paddingBottom: '13px' }
          }}
          {...register('password')}
        />

        <div className='flex justify-between items-center flex-wrap gap-x-3 gap-y-1'>
          <Controller
            control={control}
            name='remember'
            render={({ field }) => (
              <FormControlLabel
                control={
                  <Checkbox
                    checked={field.value}
                    onChange={event => field.onChange(event.target.checked)}
                    sx={{ color: '#176B4D', '&.Mui-checked': { color: '#176B4D' } }}
                  />
                }
                label={
                  <Typography variant='body2' sx={{ color: '#4B6559' }}>
                    Ingat saya di perangkat ini
                  </Typography>
                }
              />
            )}
          />

          <Typography
            className='text-end'
            component={Link}
            href='/forgot-password'
            sx={{ fontSize: '0.875rem', fontWeight: 600, color: '#176B4D' }}
          >
            Lupa kata sandi?
          </Typography>
        </div>

        <Button
          fullWidth
          variant='contained'
          type='submit'
          disabled={isPending}
          sx={{
            bgcolor: '#176B4D',
            color: '#ffffff',
            fontWeight: 600,
            minHeight: 52,
            py: 0,
            px: 2,
            borderRadius: '10px',
            textTransform: 'none',
            fontSize: '0.9375rem',
            lineHeight: 1.2,
            '&:hover': { bgcolor: '#104D39' }
          }}
        >
          {isPending ? 'Memproses...' : 'Masuk'}
        </Button>

        <div className='flex justify-center items-center flex-wrap gap-1.5 mbs-2'>
          <Typography variant='body2' sx={{ color: '#66756D' }}>
            Belum punya akun?
          </Typography>
          <Typography
            component={Link}
            href='/register'
            sx={{ color: '#176B4D', fontWeight: 700, fontSize: '0.875rem' }}
          >
            Daftar
          </Typography>
        </div>
      </form>
    </>
  )
}

export default LoginForm
