import { formatDay } from '@utils/formatDay/formatDay'

import type { IPlannedWorkout } from '@hooks/useWorkoutLog/useWorkoutLog.types'

export const toNextText = ({
  day,
  daysAhead,
  plannedTime,
}: Pick<IPlannedWorkout, 'day' | 'daysAhead' | 'plannedTime'>) => {
  const when = ['today', 'tomorrow'][daysAhead] ?? `on ${formatDay(day)}`
  return `Next, ${when}${plannedTime ? ` at ${plannedTime}` : ''}`
}
