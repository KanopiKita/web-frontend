import type {
  CreateFormTemplateInput,
  FormTemplateDto,
  FormTemplateEvidenceRules,
  FormTemplateField,
  FormTemplateFormValues,
  FormTemplateTaskType
} from './types'

/** Display labels for known task keys; unknown keys fall back to the raw key in the UI. */
export const TASK_LABELS: Record<string, string> = {
  tree_registration: 'Registrasi & Tagging Pohon Baru',
  tree_inspection: 'Inspeksi Kesehatan & Triage Hama',
  monitoring: 'Monitoring Berkala Pertumbuhan & Karbon'
}

export const TASK_OPTIONS: { value: FormTemplateTaskType; label: string }[] = [
  { value: 'tree_registration', label: 'tree_registration — Registrasi Pohon Baru' },
  { value: 'tree_inspection', label: 'tree_inspection — Inspeksi Kesehatan Pohon' },
  { value: 'monitoring', label: 'monitoring — Monitoring Berkala' }
]

export const DEFAULT_TEMPLATE_FORM_VALUES: FormTemplateFormValues = {
  taskType: 'monitoring',
  version: 2,
  minPhotos: 1,
  maxPhotos: 4
}

/**
 * The template editor publishes a fixed survey schema; only the task type,
 * version, and evidence limits are configurable from this page.
 */
export const NEW_TEMPLATE_FIELDS: FormTemplateField[] = [
  { name: 'diameter_cm', label: 'Diameter Batang (DBH cm)', type: 'number', required: true },
  { name: 'height_m', label: 'Tinggi Pohon (m)', type: 'number', required: true },
  {
    name: 'health_status',
    label: 'Status Kesehatan',
    type: 'select',
    options: ['HEALTHY', 'ATTENTION', 'UNHEALTHY', 'CRITICAL'],
    required: true
  },
  { name: 'canopy_cover_pct', label: 'Tutupan Tajuk (%)', type: 'number' },
  { name: 'notes', label: 'Catatan Lapangan Surveyor', type: 'textarea' }
]

export function getTemplateFields(template: FormTemplateDto): FormTemplateField[] {
  return template.schema?.fields ?? []
}

/** Human-readable evidence summary used on the template cards. */
export function getEvidenceSummary(rules: FormTemplateEvidenceRules | null): string {
  return `📸 Foto: ${rules?.min_photos ?? 1}–${rules?.max_photos ?? 5} • 📍 GPS Wajib`
}

export function buildTemplateCreateInput(values: FormTemplateFormValues): CreateFormTemplateInput {
  return {
    task_type: values.taskType,
    version: values.version,
    schema: { fields: NEW_TEMPLATE_FIELDS },
    evidence_rules: {
      min_photos: values.minPhotos,
      max_photos: values.maxPhotos,
      require_gps: true
    }
  }
}
