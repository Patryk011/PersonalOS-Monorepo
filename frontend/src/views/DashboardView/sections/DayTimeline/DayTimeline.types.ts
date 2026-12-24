import type { TTimelineItem } from '@hooks/useDashboard/useDashboard.types'

export interface IDayTimelineProps {
  items: ReadonlyArray<TTimelineItem>
  timezone: string
}

export type TTimelineMoment = 'earlier' | 'later' | 'now'
