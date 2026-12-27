import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

export const historyHref = '/meditation/history'

export const toMonthHref = (day: Date) => `${historyHref}?view=month&date=${toIsoDay(day)}`
