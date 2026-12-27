import type { TTimelineItem } from '@hooks/api/dashboard/useDashboard/useDashboard.types'

export interface IDayTimelineProps {
  items: ReadonlyArray<TTimelineItem>
  timezone: string
}

export type TTimelineMoment = 'earlier' | 'later' | 'now'
