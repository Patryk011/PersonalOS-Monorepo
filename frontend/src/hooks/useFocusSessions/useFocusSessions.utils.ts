import { apiRequest } from '@services/api/apiRequest'

import type { IFocusSessions } from './useFocusSessions.types'

export const loadFocusSessions = async (from: string, to: string): Promise<IFocusSessions> => {
  const [sessions, days, calendar, tasks] = await Promise.all([
    apiRequest('get', '/api/v1/focus/sessions', { from, to }),
    apiRequest('get', '/api/v1/focus/daily-stats', { from, to }),
    apiRequest('get', '/api/v1/calendar', { from, to }),
    apiRequest('get', '/api/v1/tasks', { unscheduledOnly: true }),
  ])
  return {
    days,
    planItems: calendar.days.flatMap(({ items }) => items),
    sessions: sessions.filter(({ kind }) => kind === 'WORK'),
    tasks,
  }
}
