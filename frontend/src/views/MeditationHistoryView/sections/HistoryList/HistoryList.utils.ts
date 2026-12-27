import { formatDay } from '@utils/formatDay/formatDay'
import { formatDuration } from '@utils/formatDuration/formatDuration'

import type { IMeditationEntry } from '@hooks/useMeditation/useMeditation.types'

import { historyListText } from './HistoryList.consts'

export const toDayTitle = (date: string, today: string) => {
  const title = formatDay(new Date(`${date}T00:00`))
  return date === today ? `${title}, ${historyListText.today}` : title
}

export const toEntryTitle = ({ kind, startTime, timeOfDay }: IMeditationEntry) =>
  kind === 'skipped' ? historyListText[timeOfDay] : `${historyListText[timeOfDay]}, ${startTime}`

export const toEntryResult = ({ actualSeconds, isRunning, kind }: IMeditationEntry) => {
  if (kind === 'actual') {
    return formatDuration(actualSeconds)
  }
  return historyListText[isRunning ? 'running' : kind]
}
