import type {
  CreateFormTemplateInput,
  FormTemplateDto,
  FormTemplateEvidenceRules,
  FormTemplateField,
  FormTemplateFieldForm,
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

/**
 * Default schema fields. Admin dapat menambah/mengubah field di editor template.
 */
export const NEW_TEMPLATE_FIELDS: FormTemplateField[] = [
  { name: 'diameter_cm', label: 'Dimensi - Diameter (cm)', type: 'number', required: true, min: 1 },
  { name: 'height_m', label: 'Dimensi - Tinggi (m)', type: 'number', required: true, min: 0.5 },
  {
    name: 'health_status',
    label: 'Kondisi Pohon',
    type: 'select',
    options: ['SEHAT', 'KURANG_SEHAT', 'MATI'],
    required: true
  },
  { name: 'canopy_cover_pct', label: 'Tutupan Tajuk (%)', type: 'number', min: 0, max: 100 },
  { name: 'notes', label: 'Catatan Lapangan Surveyor', type: 'textarea' }
]

/** Ubah label tampilan menjadi key field yang aman (snake_case, diawali huruf). */
export function fieldNameFromLabel(label: string): string {
  const slug = (label || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .replace(/^(\d)/, 'field_$1')

  return slug || 'field'
}

/** Pastikan setiap field punya key unik; key yang sudah ada dipertahankan. */
export function assignFieldNames(fields: FormTemplateFieldForm[]): FormTemplateFieldForm[] {
  const used = new Set<string>()

  const uniqueName = (base: string) => {
    let candidate = base
    let suffix = 2

    while (used.has(candidate)) {
      candidate = `${base}_${suffix}`
      suffix += 1
    }
    used.add(candidate)

    return candidate
  }

  return fields.map(field => {
    const explicit = (field.name || '').trim()
    const base = /^[a-zA-Z][a-zA-Z0-9_]*$/.test(explicit)
      ? explicit
      : fieldNameFromLabel(field.label || '')

    return { ...field, name: uniqueName(base) }
  })
}

export function toTemplateFieldForm(field: FormTemplateField): FormTemplateFieldForm {
  return {
    name: field.name,
    label: field.label || field.name,
    type: (field.type as FormTemplateFieldForm['type']) || 'text',
    required: Boolean(field.required),
    optionsText: (field.options || []).join(', '),
    min: field.min,
    max: field.max
  }
}

export function fromTemplateFieldForm(field: FormTemplateFieldForm): FormTemplateField {
  const options =
    field.type === 'select'
      ? (field.optionsText || '')
          .split(',')
          .map(option => option.trim())
          .filter(Boolean)
      : undefined
  return {
    name: field.name.trim(),
    label: field.label.trim() || field.name.trim(),
    type: field.type,
    required: Boolean(field.required),
    ...(options ? { options } : {}),
    ...(field.type === 'number' && typeof field.min === 'number' && Number.isFinite(field.min)
      ? { min: field.min }
      : {}),
    ...(field.type === 'number' && typeof field.max === 'number' && Number.isFinite(field.max)
      ? { max: field.max }
      : {})
  }
}

export const DEFAULT_TEMPLATE_FORM_VALUES: FormTemplateFormValues = {
  taskType: 'monitoring',
  version: 2,
  minPhotos: 1,
  maxPhotos: 4,
  status: 'PUBLISHED',
  fields: NEW_TEMPLATE_FIELDS.map(toTemplateFieldForm)
}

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
    schema: { fields: (values.fields || []).map(fromTemplateFieldForm) },
    evidence_rules: {
      min_photos: values.minPhotos,
      max_photos: values.maxPhotos,
      require_gps: true
    },
    status: values.status || 'PUBLISHED'
  }
}
