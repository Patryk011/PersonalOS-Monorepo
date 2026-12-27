import { addDays } from '@utils/addDays/addDays'
import { findMonthStart } from '@utils/findMonthStart/findMonthStart'

export const findGridEnd = (gridStart: Date, day: Date) => {
  const nextMonth = findMonthStart(day, 1)
  const daysAfter = (gridStart.getDay() - nextMonth.getDay() + 7) % 7
  return addDays(nextMonth, daysAfter - 1)
}
