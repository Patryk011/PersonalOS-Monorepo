import { toMinutes } from '@utils/toMinutes/toMinutes'
import { toTime } from '@utils/toTime/toTime'

import { lastQuarterMinute } from './DayPlan.consts'

export const toNextQuarter = (now: string) => toTime(Math.min(Math.ceil(toMinutes(now) / 15) * 15, lastQuarterMinute))
