import type { TTimelineItem } from '@hooks/useDashboard/useDashboard.types'

import type { TModuleTone } from '@ui/Icon/Icon.types'

export const timelineItemText = {
  actual: 'Actual',
  done: 'Done',
  now: 'Now',
  planned: 'Planned',
  skipped: 'Skipped',
  until: 'Until',
}

export const toneByType: Partial<Record<TTimelineItem['type'], TModuleTone>> = {
  FOCUS: 'focus',
  MEDITATION: 'meditation',
  WORKOUT: 'fitness',
}

export const shortItemSeconds = 1800
