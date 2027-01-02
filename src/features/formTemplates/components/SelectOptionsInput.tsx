'use client'

import { useState } from 'react'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

interface SelectOptionsInputProps {
  value: string[]
  error?: string
  onChange: (options: string[]) => void
}

export default function SelectOptionsInput({ value, error, onChange }: SelectOptionsInputProps) {
  const [draft, setDraft] = useState('')

  const addOption = () => {
    const next = draft.trim()

    if (!next) return

    if (!value.some(option => option.toLowerCase() === next.toLowerCase())) {
      onChange([...value, next])
    }
    setDraft('')
  }

  const removeOption = (index: number) => {
    onChange(value.filter((_, itemIndex) => itemIndex !== index))
  }

  return (
    <Box>
      <Typography variant='body2' sx={{ fontWeight: 500, color: 'text.secondary', mb: 1 }}>
        Opsi Pilihan
      </Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems='flex-start'>
        <TextField
          fullWidth
          size='small'
          placeholder='Tulis nama opsi lalu tekan Enter'
          value={draft}
          onChange={event => setDraft(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Enter') {
              event.preventDefault()
              addOption()
            }
          }}
          error={Boolean(error)}
          helperText={error || 'Tambahkan minimal satu opsi pilihan.'}
        />
        <Button
          type='button'
          variant='outlined'
          size='small'
          startIcon={<i className='ri-add-line' />}
          disabled={!draft.trim()}
          onClick={addOption}
          sx={{ textTransform: 'none', flexShrink: 0 }}
        >
          Tambah
        </Button>
      </Stack>
      {value.length > 0 && (
        <Stack direction='row' spacing={1} flexWrap='wrap' useFlexGap sx={{ mt: 1.5 }}>
          {value.map((option, index) => (
            <Chip
              key={`${option}-${index}`}
              label={option}
              size='small'
              onDelete={() => removeOption(index)}
              sx={{ fontWeight: 500 }}
            />
          ))}
        </Stack>
      )}
    </Box>
  )
}
