import { apiRequest } from '@services/api/apiRequest'

import { useLoad } from '../useLoad/useLoad'
import { useOptimisticSave } from '../useOptimisticSave/useOptimisticSave'
import type { TTrainingDay } from '../useWorkoutLog/useWorkoutLog.types'
import { saveWeeklyPlan } from '../useWorkoutLog/useWorkoutLog.utils'
import type { TTrainingWeek } from './useTrainingCalendar.types'
import { loadTrainingCalendar } from './useTrainingCalendar.utils'

export const useTrainingCalendar = (weekStarts: ReadonlyArray<string>) => {
  const { data, hasFailed, retry, update } = useLoad(() => loadTrainingCalendar(weekStarts))
  const { save, unsaved } = useOptimisticSave()

  const refresh = () => loadTrainingCalendar(weekStarts).then((calendar) => update(() => calendar), retry)

  const savePlan = async (days: Array<TTrainingDay>) => {
    await saveWeeklyPlan(days)
    await refresh()
  }

  const toggleDeload = ({ deloadWeek, weekFrom }: TTrainingWeek) =>
    save({
      request: async () => {
        await (deloadWeek
          ? apiRequest('delete', '/api/v1/fitness/deload-weeks/{weekStartDate}', undefined, weekFrom)
          : apiRequest('post', '/api/v1/fitness/deload-weeks', { weekStartDate: weekFrom }))
        await refresh()
      },
      show: () => undefined,
      undo: () => undefined,
    })

  return { calendar: data, hasFailed, retry, savePlan, toggleDeload, unsaved }
}
