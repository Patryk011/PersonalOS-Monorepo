import { toMinutes } from '@utils/toMinutes/toMinutes'

import type { TTimelineItem } from '@hooks/api/dashboard/useDashboard/useDashboard.types'

import type { TTimelineMoment } from './DayTimeline.types'

export const toShowEarlierText = (count: number) => `Show ${count} earlier ${count === 1 ? 'item' : 'items'}`

export const findMoment = (
  { plannedSeconds, startTime }: Pick<TTimelineItem, 'plannedSeconds' | 'startTime'>,
  now: string,
): TTimelineMoment => {
  const start = toMinutes(startTime)
  if (toMinutes(now) < start) {
    return 'later'
  }
  return toMinutes(now) < start + plannedSeconds / 60 ? 'now' : 'earlier'
}
