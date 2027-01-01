import { addDays } from '../addDays/addDays'
import { findWeekStart } from '../findWeekStart/findWeekStart'

/** 1 is Monday and 7 is Sunday. */
export const toWeekdays = (weekStartsOn: 'MONDAY' | 'SUNDAY') => {
  const weekStart = findWeekStart(new Date(2027, 0, 4), weekStartsOn)
  return Array.from({ length: 7 }, (_, index) => {
    const day = addDays(weekStart, index)
    return {
      dayOfWeek: day.getDay() || 7,
      long: day.toLocaleDateString('en-GB', { weekday: 'long' }),
      short: day.toLocaleDateString('en-GB', { weekday: 'short' }),
    }
  })
}
