import { toWeekdays } from '../toWeekdays/toWeekdays'

export const toScheduleText = (days: ReadonlyArray<number>, weekStartsOn: 'MONDAY' | 'SUNDAY') =>
  days.length === 7
    ? 'Every day'
    : toWeekdays(weekStartsOn)
        .filter(({ dayOfWeek }) => days.includes(dayOfWeek))
        .map(({ short }) => short)
        .join(', ')
