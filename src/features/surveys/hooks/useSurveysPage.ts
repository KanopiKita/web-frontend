'use client'

import { useMemo, useState } from 'react'

import { getSurveysErrorMessage } from '../errors'
import {
  isApprovedStatus,
  isPendingReviewStatus,
  isRevisionStatus,
  toSurveyIncidentItem,
  toSurveySubmissionItem
} from '../lib'
import type {
  SurveyReviewDecision,
  SurveysFeedbackState,
  SurveysPageController,
  SurveysViewMode
} from '../types'
import type { SurveyTreeDto } from '../types'
import { useSurveys } from './useSurveys'

export function useSurveysPage(): SurveysPageController {
  const {
    reviewQueueQuery,
    treesQuery,
    incidentsQuery,
    reviewSubmission,
    sync: syncSurveys
  } = useSurveys()

  const [viewMode, setViewMode] = useState<SurveysViewMode>('kanban')
  const [selectedBatch, setSelectedBatch] = useState<SurveysPageController['selectedBatch']>(null)
  const [selectedTree, setSelectedTree] = useState<SurveyTreeDto | null>(null)
  const [reviewNotes, setReviewNotes] = useState('')
  const [feedback, setFeedback] = useState<SurveysFeedbackState | null>(null)
  const [syncing, setSyncing] = useState(false)

  const surveys = useMemo(
    () => (reviewQueueQuery.data ?? []).map(toSurveySubmissionItem),
    [reviewQueueQuery.data]
  )

  const incidents = useMemo(
    () => (incidentsQuery.data ?? []).map(toSurveyIncidentItem),
    [incidentsQuery.data]
  )

  const trees = useMemo(() => treesQuery.data ?? [], [treesQuery.data])

  const pending = useMemo(
    () => surveys.filter(submission => isPendingReviewStatus(submission.reviewStatus)),
    [surveys]
  )

  const revisions = useMemo(
    () => surveys.filter(submission => isRevisionStatus(submission.reviewStatus)),
    [surveys]
  )

  const approved = useMemo(
    () => surveys.filter(submission => isApprovedStatus(submission.reviewStatus)),
    [surveys]
  )

  const attentionTrees = useMemo(
    () => trees.filter(tree => tree.healthStatus === 'ATTENTION'),
    [trees]
  )

  const eligibleTrees = useMemo(
    () => trees.filter(tree => tree.adoptionStatus === 'ELIGIBLE'),
    [trees]
  )

  const errors: string[] = []

  if (reviewQueueQuery.error) {
    errors.push(getSurveysErrorMessage(reviewQueueQuery.error, 'Gagal memuat antrean review.'))
  }

  if (treesQuery.error) {
    errors.push(getSurveysErrorMessage(treesQuery.error, 'Gagal memuat data pohon.'))
  }

  if (incidentsQuery.error) {
    errors.push(getSurveysErrorMessage(incidentsQuery.error, 'Gagal memuat data insiden.'))
  }

  const sync = () => {
    setSyncing(true)

    void (async () => {
      try {
        await syncSurveys()
      } catch (syncError) {
        setFeedback({
          type: 'error',
          message: getSurveysErrorMessage(syncError, 'Gagal menyinkronkan data survei.')
        })
      } finally {
        setSyncing(false)
      }
    })()
  }

  const openReview = (submission: SurveysPageController['selectedBatch'], resetNotes = false) => {
    if (resetNotes) setReviewNotes('')
    setSelectedBatch(submission)
  }

  const closeReview = () => setSelectedBatch(null)
  const openTreeDetail = (tree: SurveyTreeDto) => setSelectedTree(tree)
  const closeTreeDetail = () => setSelectedTree(null)

  const decide = async (decision: SurveyReviewDecision) => {
    if (!selectedBatch) return

    setFeedback(null)

    if (decision !== 'APPROVED' && !reviewNotes.trim()) {
      setFeedback({ type: 'error', message: 'Catatan reviewer wajib diisi untuk meminta revisi.' })

      return
    }

    try {
      await reviewSubmission.mutateAsync({
        id: selectedBatch.id,
        input: {
          decision,
          notes:
            reviewNotes.trim() ||
            (decision === 'APPROVED' ? 'Batch disetujui oleh Admin Backoffice.' : undefined)
        }
      })

      setFeedback({
        type: 'success',
        message: `Batch ${selectedBatch.batchId} berhasil diperbarui menjadi ${
          decision === 'APPROVED' ? 'DISETUJUI' : 'BUTUH REVISI'
        }.`
      })
      setSelectedBatch(null)
      setReviewNotes('')
    } catch (submitError) {
      setFeedback({
        type: 'error',
        message: getSurveysErrorMessage(
          submitError,
          'Gagal menyimpan keputusan review ke backend.'
        )
      })
    }
  }

  return {
    viewMode,
    surveys,
    pending,
    revisions,
    approved,
    attentionTrees,
    eligibleTrees,
    incidents,
    loading:
      reviewQueueQuery.isLoading ||
      treesQuery.isLoading ||
      incidentsQuery.isLoading ||
      syncing,
    error: errors.length > 0 ? errors.join(' ') : null,
    feedback,
    selectedBatch,
    selectedTree,
    reviewNotes,
    submitting: reviewSubmission.isPending,
    changeViewMode: setViewMode,
    sync,
    openReview,
    closeReview,
    openTreeDetail,
    closeTreeDetail,
    changeReviewNotes: setReviewNotes,
    decide,
    clearFeedback: () => setFeedback(null)
  }
}
