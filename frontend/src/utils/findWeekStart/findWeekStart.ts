import { addDays } from '../addDays/addDays'

export const findWeekStart = (day: Date, weekStartsOn: 'MONDAY' | 'SUNDAY') => {
  const firstWeekday = weekStartsOn === 'SUNDAY' ? 0 : 1
  return addDays(day, -((day.getDay() - firstWeekday + 7) % 7))
}
