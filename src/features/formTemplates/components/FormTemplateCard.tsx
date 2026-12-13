'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'

import { TASK_LABELS, getEvidenceSummary, getTemplateFields } from '../lib'
import type { FormTemplateCardProps } from '../types'

export default function FormTemplateCard({ template, onInspect }: FormTemplateCardProps) {
  const fields = getTemplateFields(template)

  return (
    <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0', height: '100%' }}>
      <CardContent sx={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Chip
            label={`Versi v${template.version}`}
            size='small'
            sx={{ bgcolor: '#E7F3EC', color: '#176B4D', fontWeight: 700 }}
          />
          <Chip
            label={template.status}
            size='small'
            color={template.status === 'PUBLISHED' ? 'success' : 'default'}
            sx={{ fontWeight: 700 }}
          />
        </Box>

        <Box>
          <Typography variant='h6' sx={{ fontWeight: 700, color: 'text.primary' }}>
            {TASK_LABELS[template.taskType] || template.taskType}
          </Typography>
          <Typography variant='caption' sx={{ color: '#176B4D', fontWeight: 600 }}>
            Task Key: <code>{template.taskType}</code> • Checksum: <code>{template.checksum}</code>
          </Typography>
        </Box>

        <Box sx={{ p: 2, bgcolor: 'action.hover', borderRadius: '10px', flex: 1 }}>
          <Typography variant='caption' sx={{ fontWeight: 700, color: 'text.secondary', display: 'block', mb: 1 }}>
            FIELD INPUT ({fields.length} Variabel):
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
            {fields.map((field, index) => (
              <Chip
                key={`${field.name}-${index}`}
                label={`${field.label} (${field.type})`}
                size='small'
                sx={{ bgcolor: '#FFFFFF', border: '1px solid #DFE7E0', fontSize: '0.7rem' }}
              />
            ))}
          </Box>
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 1 }}>
          <Typography variant='caption' sx={{ color: 'text.secondary' }}>
            {getEvidenceSummary(template.evidenceRules)}
          </Typography>
          <Button
            size='small'
            variant='outlined'
            onClick={() => onInspect(template)}
            sx={{ borderColor: '#176B4D', color: '#176B4D', fontWeight: 600 }}
          >
            Lihat JSON
          </Button>
        </Box>
      </CardContent>
    </Card>
  )
}
