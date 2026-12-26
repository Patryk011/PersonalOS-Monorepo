import type { ICalendarDay } from '../../CalendarView.types'

export interface IWeekStripProps {
  days: ReadonlyArray<ICalendarDay>
  selectedDay: Date
}
