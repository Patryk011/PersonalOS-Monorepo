import type { ICalendarDay } from '../../CalendarView.types'

export const findDayKind = ({ items, payments }: Pick<ICalendarDay, 'items' | 'payments'>) =>
  items.some(({ status }) => status === 'DONE' || status === 'RUNNING') ||
  payments.some(({ status }) => status === 'CONFIRMED')
    ? 'actual'
    : 'planned'
