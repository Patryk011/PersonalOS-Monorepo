import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

export const toDayHref = (day: Date, daysAway: number) => {
  const target = new Date(day.getFullYear(), day.getMonth(), day.getDate() + daysAway)
  return `/planner?date=${toIsoDay(target)}`
}
