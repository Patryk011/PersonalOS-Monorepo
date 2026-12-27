import type { TCalendar, TPayment } from '@hooks/api/calendar/useCalendar/useCalendar.types'
import type { TPlanItem } from '@hooks/api/planItems/usePlanner/usePlanner.types'

export type TItemTypes = ReadonlyArray<'PAYMENT' | TPlanItem['type']>

export interface ICalendarPeriod {
  calendar?: TCalendar
  from: Date
  hiddenTypes: TItemTypes
  to: Date
  today: Date | null
}

export interface ICalendarDay {
  date: string
  day: Date
  isToday: boolean
  items: ReadonlyArray<TPlanItem>
  payments: ReadonlyArray<TPayment>
}
