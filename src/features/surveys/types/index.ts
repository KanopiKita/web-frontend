export type SurveysViewMode = 'kanban' | 'table'

export type SurveyReviewDecision = 'APPROVED' | 'REVISION_REQUIRED'

export interface SurveyAreaDto {
  id?: string
  name?: string
}

export interface SurveyAssignmentDto {
  id?: string
  code?: string
  type?: string
  area?: SurveyAreaDto | null
}

export interface SurveyAuthorDto {
  id?: string
  name?: string
  email?: string
}

export interface SurveyEvidenceDto {
  id: string
  submissionId?: string
  mime?: string
  bytes?: number
  capturedAt?: string
  lat?: number | null
  lon?: number | null
  accuracyM?: number | null
  uploadState?: string
}

export interface SurveyReviewDto {
  id: string
  decision?: string
  notes?: string | null
  createdAt?: string
  reviewer?: { id?: string; name?: string } | null
}

export interface SurveySubmissionDto {
  id: string
  assignment?: SurveyAssignmentDto | null
  author?: SurveyAuthorDto | null
  taskType?: string
  status?: string
  payload?: Record<string, unknown> | null
  submittedAt?: string
  evidence?: SurveyEvidenceDto[]
  reviews?: SurveyReviewDto[]
}

export interface SurveySpeciesDto {
  id?: string
  localName?: string
  scientificName?: string
}

export interface SurveyTreeMeasurementDto {
  id?: string
  dbhCm?: number | string | null
  heightM?: number | string | null
  healthStatus?: string | null
  measuredAt?: string | null
  notes?: string | null
}

export interface SurveyTreeDto {
  id: string
  treeCode: string
  healthStatus?: string
  adoptionStatus?: string
  dbh_cm?: number | string | null
  height_m?: number | string | null
  last_monitored_at?: string | null
  monitoring_count?: number | null
  measurements?: SurveyTreeMeasurementDto[]
  species?: SurveySpeciesDto | null
}

export interface SurveyIncidentTreeDto {
  id?: string
  treeCode?: string
}

export interface SurveyIncidentDto {
  id: string
  description: string
  severity?: string
  tree?: SurveyIncidentTreeDto | null
}

export interface ReviewSurveySubmissionInput {
  decision: SurveyReviewDecision
  notes?: string
}

export interface SurveyPayloadField {
  key: string
  value: string
}

export interface SurveyEvidenceItem {
  id: string
  mime: string
  bytes: number | null
  capturedAt: string
  lat: number | null
  lon: number | null
  accuracyM: number | null
  uploadState: string
}

export interface SurveyReviewItem {
  id: string
  decision: string
  notes: string | null
  reviewer: string
  createdAt: string
}

export interface SurveySubmissionItem {
  id: string
  batchId: string
  assignmentCode: string
  taskType: string
  area: string
  surveyor: string
  totalTreesSubmitted: number | null
  treeCode: string
  date: string
  reviewStatus: string
  notes: string
  diameterCm?: number
  heightM?: number
  payloadFields: SurveyPayloadField[]
  evidence: SurveyEvidenceItem[]
  reviews: SurveyReviewItem[]
  submittedAt?: string
}

export interface SurveyIncidentItem {
  id: string
  ticketCode: string
  treeCode: string
  severityLabel: string
  description: string
}

export interface SurveysFeedbackState {
  type: 'success' | 'error'
  message: string
}

export interface SurveysKanbanBoardProps {
  pending: SurveySubmissionItem[]
  revisions: SurveySubmissionItem[]
  approved: SurveySubmissionItem[]
  attentionTrees: SurveyTreeDto[]
  eligibleTrees: SurveyTreeDto[]
  incidents: SurveyIncidentItem[]
  onReview: (submission: SurveySubmissionItem) => void
  onOpenTreeDetail: (tree: SurveyTreeDto) => void
}

export interface SurveysBatchTableProps {
  surveys: SurveySubmissionItem[]
  onReview: (submission: SurveySubmissionItem) => void
}

export interface ReviewBatchDialogProps {
  batch: SurveySubmissionItem | null
  reviewable?: boolean
  notes: string
  submitting: boolean
  onNotesChange: (notes: string) => void
  onClose: () => void
  onDecision: (decision: SurveyReviewDecision) => void
}

export interface SurveysPageController {
  viewMode: SurveysViewMode
  surveys: SurveySubmissionItem[]
  pending: SurveySubmissionItem[]
  revisions: SurveySubmissionItem[]
  approved: SurveySubmissionItem[]
  attentionTrees: SurveyTreeDto[]
  eligibleTrees: SurveyTreeDto[]
  incidents: SurveyIncidentItem[]
  loading: boolean
  error: string | null
  feedback: SurveysFeedbackState | null
  selectedBatch: SurveySubmissionItem | null
  selectedTree: SurveyTreeDto | null
  reviewNotes: string
  submitting: boolean
  changeViewMode: (mode: SurveysViewMode) => void
  sync: () => void
  openReview: (submission: SurveySubmissionItem, resetNotes?: boolean) => void
  closeReview: () => void
  openTreeDetail: (tree: SurveyTreeDto) => void
  closeTreeDetail: () => void
  changeReviewNotes: (notes: string) => void
  decide: (decision: SurveyReviewDecision) => void
  clearFeedback: () => void
}
