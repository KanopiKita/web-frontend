'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { calendarApi } from '../api'
import { isActiveSurveyor, toSurveyorOption } from '../lib'
import { calendarQueryKeys } from '../queryKeys'
import type { CreateAssignmentInput } from '../types'

export function useCalendar() {
  const queryClient = useQueryClient()

  const assignmentsQuery = useQuery({
    queryKey: calendarQueryKeys.assignments(),
    queryFn: calendarApi.listAssignments
  })

  const areasQuery = useQuery({
    queryKey: calendarQueryKeys.areas(),
    queryFn: calendarApi.listAreas,
    staleTime: 60_000
  })

  const surveyorsQuery = useQuery({
    queryKey: calendarQueryKeys.users(),
    queryFn: calendarApi.listUsers,
    staleTime: 60_000,
    select: users => users.filter(isActiveSurveyor).map(toSurveyorOption)
  })

  const invalidateAssignments = () => queryClient.invalidateQueries({ queryKey: calendarQueryKeys.assignments() })

  const createAssignment = useMutation({
    mutationFn: (input: CreateAssignmentInput) => calendarApi.createAssignment(input),
    onSuccess: invalidateAssignments
  })

  const cancelAssignment = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => calendarApi.cancelAssignment(id, reason),
    onSuccess: invalidateAssignments
  })

  const startAssignment = useMutation({
    mutationFn: (id: string) => calendarApi.startAssignment(id),
    onSuccess: invalidateAssignments
  })

  return {
    assignmentsQuery,
    areasQuery,
    surveyorsQuery,
    createAssignment,
    cancelAssignment,
    startAssignment
  }
}
