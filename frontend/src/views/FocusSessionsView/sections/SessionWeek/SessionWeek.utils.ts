import { formatDay } from '@utils/formatDay/formatDay'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import type { TFocusSession } from '@hooks/api/focusSessions/useFocusSessions/useFocusSessions.types'

import type { ISessionDay, ISessionDaysInput } from './SessionWeek.types'

export const toSessionsHref = (day: Date) => `/focus/sessions?date=${toIsoDay(day)}`

export const toSessionDays = ({ days, planItems, sessions, today }: ISessionDaysInput): ReadonlyArray<ISessionDay> =>
  days
    .map(({ actualSeconds, date, plannedSeconds }) => {
      const day = new Date(`${date}T00:00`)
      return {
        actualSeconds,
        date,
        plannedSeconds,
        rows: sessions
          .filter(({ sessionDate }) => sessionDate === date)
          .map((session) => ({
            session,
            title: session.taskTitle ?? planItems.find(({ id }) => id === session.planItemId)?.title,
          })),
        title: day.getTime() === today?.getTime() ? `${formatDay(day)}, today` : formatDay(day),
      }
    })
    .filter(({ rows }) => rows.length > 0)
    .toReversed()

export const toWeekSummary = (sessions: ReadonlyArray<Pick<TFocusSession, 'status'>>) => {
  const completed = sessions.filter(({ status }) => status === 'COMPLETED').length
  return `${sessions.length} ${sessions.length === 1 ? 'session' : 'sessions'}, ${completed} completed.`
}
