import { addDays } from '@utils/addDays/addDays'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

export const toDayHref = (day: Date, daysAway: number) => `/planner?date=${toIsoDay(addDays(day, daysAway))}`
