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

export interface SurveySubmissionDto {
  id: string
  assignment?: SurveyAssignmentDto | null
  author?: SurveyAuthorDto | null
  taskType?: string
  status?: string
  payload?: Record<string, unknown> | null
  submittedAt?: string
}

export interface SurveySpeciesDto {
  id?: string
  localName?: string
  scientificName?: string
}

export interface SurveyTreeDto {
  id: string
  treeCode: string
  healthStatus?: string
  adoptionStatus?: string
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
}

export interface SurveysBatchTableProps {
  surveys: SurveySubmissionItem[]
  onReview: (submission: SurveySubmissionItem) => void
}

export interface ReviewBatchDialogProps {
  batch: SurveySubmissionItem | null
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
  reviewNotes: string
  submitting: boolean
  changeViewMode: (mode: SurveysViewMode) => void
  sync: () => void
  openReview: (submission: SurveySubmissionItem, resetNotes?: boolean) => void
  closeReview: () => void
  changeReviewNotes: (notes: string) => void
  decide: (decision: SurveyReviewDecision) => void
  clearFeedback: () => void
}
