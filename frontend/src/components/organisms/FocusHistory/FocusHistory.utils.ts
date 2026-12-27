import { formatDuration } from '@utils/formatDuration/formatDuration'

import type { IFocusProgress } from '@hooks/useFocusTimer/useFocusTimer.types'

export const toSummary = (days: IFocusProgress['days'], today: string) => {
  const past = days.filter(({ date }) => date <= today)
  const focused = past.filter(({ actualSeconds }) => actualSeconds > 0)
  const total = focused.reduce((sum, { actualSeconds }) => sum + actualSeconds, 0)
  return `${formatDuration(total)} of focus on ${focused.length} of ${past.length} days.`
}
