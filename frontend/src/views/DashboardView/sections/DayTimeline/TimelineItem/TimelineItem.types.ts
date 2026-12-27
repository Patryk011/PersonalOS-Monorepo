import type { TTimelineItem } from '@hooks/api/dashboard/useDashboard/useDashboard.types'

import type { TTimelineMoment } from '../DayTimeline.types'

export interface ITimelineItemProps {
  isCollapsed: boolean
  item: TTimelineItem
  moment: TTimelineMoment
  now: string
}
