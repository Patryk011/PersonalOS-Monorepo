import { getCalendar } from '@api/calendar/calendar.api'
import { getFocusDailyStats } from '@api/focus/focus.api'
import { getFocusSessions } from '@api/focusSessions/focusSessions.api'
import { getTasks } from '@api/tasks/tasks.api'

import type { IFocusSessions } from './useFocusSessions.types'

export const loadFocusSessions = async (from: string, to: string): Promise<IFocusSessions> => {
  const [sessions, days, calendar, tasks] = await Promise.all([
    getFocusSessions({ from, to }),
    getFocusDailyStats({ from, to }),
    getCalendar({ from, to }),
    getTasks({ unscheduledOnly: true }),
  ])
  return {
    days,
    planItems: calendar.days.flatMap(({ items }) => items),
    sessions: sessions.filter(({ kind }) => kind === 'WORK'),
    tasks,
  }
}
