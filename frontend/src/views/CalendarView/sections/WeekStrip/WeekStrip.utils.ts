import type { ICalendarDay } from '../../CalendarView.types'

export const findDayKind = ({ items }: Pick<ICalendarDay, 'items'>) =>
  items.some(({ status }) => status === 'DONE' || status === 'RUNNING') ? 'actual' : 'planned'
