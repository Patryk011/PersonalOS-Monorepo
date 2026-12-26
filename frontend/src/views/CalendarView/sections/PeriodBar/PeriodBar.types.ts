import type { TCalendarView } from '@hooks/useCalendarView/useCalendarView.types'

export interface IPeriodBarProps {
  next: Date
  nextLabel: string
  previous: Date
  previousLabel: string
  selectedDay: Date
  title: string
  view: TCalendarView
}
