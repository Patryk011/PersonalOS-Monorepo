import { formatDay } from '@utils/formatDay/formatDay'
import { formatDayRange } from '@utils/formatDayRange/formatDayRange'

import type { TWeeklyReview } from '@hooks/api/reviews/useWeeklyReview/useWeeklyReview.types'

export const toSteps = ({
  nextWeekStart,
  weekEnd,
  weekStart,
}: Pick<TWeeklyReview, 'nextWeekStart' | 'weekEnd' | 'weekStart'>) => {
  const range = formatDayRange(new Date(`${weekStart}T00:00`), new Date(`${weekEnd}T00:00`), 'long')
  const firstDay = formatDay(new Date(`${nextWeekStart}T00:00`))
  return [
    { description: 'Read them first. The next step is for what they do not show.', title: 'Your week in numbers' },
    { description: 'A sentence each is enough. You can leave any field empty.', title: 'What was it like?' },
    { description: `They will appear in your planner on ${firstDay}.`, title: 'Choose three priorities' },
  ].map((step, index) => ({ ...step, position: `${range}, step ${index + 1} of 3` }))
}
