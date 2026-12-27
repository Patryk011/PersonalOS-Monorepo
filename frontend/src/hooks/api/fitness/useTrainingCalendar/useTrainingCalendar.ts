import { useMutation, useQuery } from '@tanstack/react-query'

import { createDeloadWeek, deleteDeloadWeek } from '@api/fitness/fitness.api'

import { saveTrainingPlan } from '@hooks/api/workouts/useWorkoutLog/useWorkoutLog.utils'
import { useOptimisticSave } from '@hooks/useOptimisticSave/useOptimisticSave'

import type { TTrainingWeek } from './useTrainingCalendar.types'
import { loadTrainingCalendar } from './useTrainingCalendar.utils'

export const useTrainingCalendar = (weekStarts: ReadonlyArray<string>) => {
  const {
    data: calendar,
    isLoadingError: hasFailed,
    refetch: retry,
  } = useQuery({ queryFn: () => loadTrainingCalendar(weekStarts), queryKey: ['training-calendar', weekStarts] })
  const { save, unsaved } = useOptimisticSave()
  const { mutateAsync: savePlan } = useMutation({ mutationFn: saveTrainingPlan })

  const toggleDeload = ({ deloadWeek, weekFrom: weekStartDate }: TTrainingWeek) =>
    save({ request: () => (deloadWeek ? deleteDeloadWeek({ weekStartDate }) : createDeloadWeek({ weekStartDate })) })

  return { calendar, hasFailed, retry, savePlan, toggleDeload, unsaved }
}
