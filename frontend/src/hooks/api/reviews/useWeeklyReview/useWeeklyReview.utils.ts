import { addDays } from '@utils/addDays/addDays'
import { findWeekStart } from '@utils/findWeekStart/findWeekStart'

export const findReviewedWeek = (today: Date, weekStartsOn: 'MONDAY' | 'SUNDAY') =>
  findWeekStart(addDays(today, -6), weekStartsOn)
