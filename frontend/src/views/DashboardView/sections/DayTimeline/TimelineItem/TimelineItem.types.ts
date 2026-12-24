import type { TTimelineItem } from '@hooks/useDashboard/useDashboard.types'

import type { TTimelineMoment } from '../DayTimeline.types'

export interface ITimelineItemProps {
  isCollapsed: boolean
  item: TTimelineItem
  moment: TTimelineMoment
  now: string
}
