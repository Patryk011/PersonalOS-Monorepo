import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

export const toCalendarHref = (day: Date) => `/fitness/calendar?date=${toIsoDay(day)}`
