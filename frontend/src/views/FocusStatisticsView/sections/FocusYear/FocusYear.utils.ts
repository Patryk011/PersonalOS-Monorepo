import { formatDay } from '@utils/formatDay/formatDay'
import { formatDuration } from '@utils/formatDuration/formatDuration'

import type { TFocusYearProps } from './FocusYear.types'

const sinceFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

export const toYearText = (days: TFocusYearProps['days'], from: string) => {
  const focused = days.filter(({ actualSeconds }) => actualSeconds > 0)
  const total = focused.reduce((sum, { actualSeconds }) => sum + actualSeconds, 0)
  const since = sinceFormat.format(new Date(`${from}T00:00`))
  return `${formatDuration(total)} of focus on ${focused.length} ${focused.length === 1 ? 'day' : 'days'} since ${since}.`
}

export const toDayTitle = (date: string, today: string) =>
  [formatDay(new Date(`${date}T00:00`)), date === today && 'today'].filter(Boolean).join(', ')
