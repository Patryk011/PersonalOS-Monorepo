import type { ICalendarFilter } from './CalendarFilters.types'

export const calendarFilters: ReadonlyArray<ICalendarFilter> = [
  { label: 'Focus', module: 'FOCUS', types: ['FOCUS'] },
  { label: 'Meditation', module: 'MEDITATION', types: ['MEDITATION'] },
  { label: 'Workouts', module: 'FITNESS', types: ['WORKOUT'] },
  { label: 'Payments', module: 'FINANCE', types: ['PAYMENT'] },
  { label: 'Tasks', types: ['TASK', 'EVENT', 'BREAK'] },
]

export const calendarFiltersText = {
  title: 'Show in the calendar',
}
