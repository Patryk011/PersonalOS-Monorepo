import { toIsoDay } from '../toIsoDay/toIsoDay'

export const toMonthKey = (day: Date) => toIsoDay(day).slice(0, 7)
