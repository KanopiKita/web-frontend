import type { UseFormReturn } from 'react-hook-form'

import type { DocumentTypeCode } from '@/libs/documents'

export type OnboardingStatus =
  | 'NOT_STARTED'
  | 'DRAFT'
  | 'PENDING'
  | 'NEEDS_REVISION'
  | 'APPROVED'
  | 'REJECTED'

export type OnboardingRole = 'ADOPTER' | 'AREA_OWNER' | 'SURVEYOR'

export type AdopterAccountType = 'INDIVIDUAL' | 'CORPORATE'
export type AdopterKind = 'INDIVIDUAL' | 'CORPORATE' | 'SPONSOR'
export type AreaCategory = 'KAWASAN_HUTAN' | 'NON_KAWASAN_HUTAN'
export type SurveyorActivityType = 'MITIGATION_ACTION' | 'TREE_MONITORING'

export type OnboardingStep = 'role' | 'info' | 'documents' | 'status' | 'welcome'

export type OnboardingDocumentStatus = 'PENDING' | 'VERIFIED' | 'REJECTED'

export interface OnboardingDocumentInput {
  kind: string
  name: string
  url?: string
  object_key?: string
  mime?: string
  size?: number
  requirement_label?: string
}

export interface OnboardingDocumentUpload {
  kind: string
  requirement_id?: string
  requirement_label?: string
  name: string
  url: string
  object_key: string
  mime: string
  size: number
}

export interface OnboardingDocument extends OnboardingDocumentInput {
  url: string
  status: OnboardingDocumentStatus
  review_notes: string | null
  reviewed_at: string | null
}

export interface OnboardingApplication {
  status: OnboardingStatus
  requested_role: OnboardingRole | string | null
  account_type: AdopterAccountType | string | null
  data: Record<string, unknown>
  documents: OnboardingDocument[]
  review_notes: string | null
  submitted_at: string | null
  decided_at: string | null
}

export interface AdminOnboardingApplication extends OnboardingApplication {
  id: string
  created_at: string
  updated_at: string
  user: {
    id: string
    name: string
    email: string
  }
}

export interface OnboardingDocumentDecision {
  kind: string
  decision: 'VERIFIED' | 'REJECTED'
  notes?: string
}

export interface ReviewOnboardingInput {
  decision: 'APPROVED' | 'REJECTED' | 'NEEDS_REVISION'
  notes?: string
  documents?: OnboardingDocumentDecision[]
}

export interface ReviewOnboardingVariables {
  id: string
  input: ReviewOnboardingInput
  user: AdminOnboardingApplication['user']
}

export type AdminOnboardingFilter = 'PENDING' | 'NEEDS_REVISION' | 'APPROVED' | 'REJECTED' | 'ALL'

export type AdminOnboardingRoleFilter = 'AREA_OWNER' | 'SURVEYOR' | 'ALL'

export interface AdminOnboardingFeedback {
  type: 'success' | 'error' | 'info'
  message: string
}

export interface AdminOnboardingReviewDialogProps {
  open: boolean
  application: AdminOnboardingApplication | null
  isPending: boolean
  onClose: () => void
  onSubmit: (input: ReviewOnboardingInput) => void
}

export interface SaveOnboardingInput {
  requested_role: OnboardingRole
  account_type?: AdopterAccountType
  data: Record<string, unknown>
  documents: OnboardingDocumentInput[]
}

export interface OnboardingFormValues {
  role: OnboardingRole | ''
  adopterKind: AdopterKind
  fullName: string
  phone: string
  provinceCode: string
  provinceName: string
  regencyCode: string
  regencyName: string
  districtCode: string
  districtName: string
  companyName: string
  interestReason: string
  cooperationScheme: string
  organizationName: string
  organizationType: string
  areaName: string
  areaLocation: string
  areaCategory: AreaCategory | ''
  areaSubcategory: string
  areaType: string
  surveyorActivityType: SurveyorActivityType | ''
  experience: string
}

export interface RoleOption {
  value: OnboardingRole
  title: string
  description: string
  icon: string
}

export interface DocumentRequirement {
  id: string
  kind: string
  label: string
  description: string
  allowed_types: DocumentTypeCode[]
  max_size_mb: number
  is_required: boolean
  sort_order?: number
}

export interface OnboardingDialogProps {
  open: boolean
  onClose: () => void
  onCompleted?: () => void
}

export interface RoleStepProps {
  value: OnboardingRole | ''
  error?: string
  onChange: (role: OnboardingRole) => void
}

export interface BasicInfoStepProps {
  form: UseFormReturn<OnboardingFormValues>
  role: OnboardingRole
  adopterKind: AdopterKind
  accountType: AdopterAccountType
  onAdopterKindChange: (kind: AdopterKind) => void
}

export interface DocumentsStepProps {
  requirements: DocumentRequirement[]
  values: Record<string, string>
  errors: Record<string, string>
  uploads: Record<string, OnboardingDocumentUpload>
  uploadErrors: Record<string, string>
  uploadingKind: string | null
  onChange: (kind: string, url: string) => void
  onUpload: (kind: string, file: File) => void
  onRemoveUpload: (kind: string) => void
}

export interface StatusStepProps {
  application: OnboardingApplication
  onRefresh: () => void
  onRevise: () => void
  onContinue: () => void
  isRefreshing: boolean
}

export interface WelcomeStepProps {
  application: OnboardingApplication
  onFinish: () => void
}
