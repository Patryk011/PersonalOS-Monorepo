import type { TTimelineItem } from '@hooks/useDashboard/useDashboard.types'

import type { TTimelineMoment } from './DayTimeline.types'

const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))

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
