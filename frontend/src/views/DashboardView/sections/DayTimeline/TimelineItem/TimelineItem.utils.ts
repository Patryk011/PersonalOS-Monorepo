import { formatDuration } from '@utils/formatDuration/formatDuration'

import type { TTimelineItem } from '@hooks/api/dashboard/useDashboard/useDashboard.types'

import { timelineItemText } from './TimelineItem.consts'

export const toProgressText = ({ actualSeconds, plannedSeconds, status }: TTimelineItem) => {
  if (status === 'SKIPPED') {
    return timelineItemText.skipped
  }
  if (actualSeconds !== null) {
    return `${timelineItemText.actual} ${formatDuration(actualSeconds)}`
  }
  if (status === 'DONE') {
    return timelineItemText.done
  }
  return `${timelineItemText.planned} ${formatDuration(plannedSeconds)}`
}

export const toActualPercent = ({ actualSeconds, plannedSeconds, status }: TTimelineItem) =>
  status === 'DONE' ? 100 : ((actualSeconds ?? 0) / plannedSeconds) * 100
