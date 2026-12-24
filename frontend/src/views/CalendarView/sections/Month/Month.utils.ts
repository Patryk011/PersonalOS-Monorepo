import { addDays } from '@utils/addDays/addDays'

export const findMonthStart = (day: Date, monthsAway = 0) => new Date(day.getFullYear(), day.getMonth() + monthsAway, 1)

export const findGridEnd = (gridStart: Date, day: Date) => {
  const nextMonth = findMonthStart(day, 1)
  const daysAfter = (gridStart.getDay() - nextMonth.getDay() + 7) % 7
  return addDays(nextMonth, daysAfter - 1)
}
