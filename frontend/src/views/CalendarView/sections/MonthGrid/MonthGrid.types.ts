import type { IPlanMarkProps } from '@atoms/PlanMark/PlanMark.types'

import type { ICalendarDay } from '../../CalendarView.types'

export interface IMonthGridProps {
  days: ReadonlyArray<ICalendarDay>
  month: number
}

export interface IDayMark extends Pick<IPlanMarkProps, 'kind' | 'tone'> {
  hiddenLabel: string
  id: string
  text: string
}
