import type { UseFormReturn } from 'react-hook-form'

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

export interface OnboardingDocument {
  kind: string
  name: string
  url: string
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

export interface SaveOnboardingInput {
  requested_role: OnboardingRole
  account_type?: AdopterAccountType
  data: Record<string, unknown>
  documents: OnboardingDocument[]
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
  kind: string
  label: string
  description: string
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
  onChange: (kind: string, url: string) => void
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
