export interface EvidenceItem {
  id: string
  submissionId: string
  targetId: string | null
  mediaKey: string
  mime: string
  bytes: number
  checksumSha256: string
  capturedAt: string
  lat: number
  lon: number
  accuracyM: number
  uploadState: string
  createdAt: string
  submission?: {
    taskType: string
    author?: { name: string } | null
    assignment?: { area?: { name: string } | null } | null
  } | null
}

export interface EvidenceArea {
  id: string
  name: string
  legalStatus: string
  legalDocUrls?: string[]
}
