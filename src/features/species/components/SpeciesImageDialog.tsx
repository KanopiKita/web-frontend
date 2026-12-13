'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

import type { SpeciesImageDialogProps } from '../types'

export default function SpeciesImageDialog({
  species,
  preview,
  isPending,
  canSave,
  error,
  onClose,
  onChooseImage,
  onRemoveImage,
  onSave
}: SpeciesImageDialogProps) {
  return (
    <Dialog open={Boolean(species)} onClose={onClose} maxWidth='xs' fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>Gambar Spesies</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          <Typography variant='body2'>
            {species?.localName} ({species?.scientificName})
          </Typography>
          {error && (
            <Typography variant='body2' color='error'>
              {error}
            </Typography>
          )}
          {preview ? (
            <Box
              component='img'
              src={preview}
              alt={species?.localName ?? 'Gambar spesies'}
              sx={{
                width: '100%',
                height: 220,
                objectFit: 'cover',
                borderRadius: 1.5,
                border: '1px solid',
                borderColor: 'divider'
              }}
            />
          ) : (
            <Box sx={{ py: 6, textAlign: 'center', bgcolor: 'action.hover', borderRadius: 1.5, color: 'text.secondary' }}>
              Belum ada gambar.
            </Box>
          )}
          <Stack direction='row' spacing={1}>
            <Button component='label' size='small' variant='outlined' disabled={isPending}>
              Pilih Gambar
              <input
                hidden
                type='file'
                accept='.jpg,.jpeg,.png'
                onChange={event => {
                  onChooseImage(event.target.files?.[0])
                  event.target.value = ''
                }}
              />
            </Button>
            {preview && (
              <Button size='small' color='error' disabled={isPending} onClick={onRemoveImage}>
                Hapus Gambar
              </Button>
            )}
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Batal</Button>
        <Button variant='contained' onClick={onSave} disabled={isPending || !canSave}>
          {isPending ? 'Menyimpan...' : 'Simpan Gambar'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
