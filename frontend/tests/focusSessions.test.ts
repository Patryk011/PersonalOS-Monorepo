import { expect, test } from 'vitest'

import type { TFocusSession } from '@hooks/useFocusSessions/useFocusSessions.types'

import { toSessionDays, toWeekSummary } from '@views/FocusSessionsView/sections/SessionWeek/SessionWeek.utils'

const session: TFocusSession = {
  actualSeconds: 3000,
  endedAt: '2027-01-12T08:50:00Z',
  id: 'first',
  kind: 'WORK',
  note: null,
  pausedAt: null,
  pausedSeconds: 0,
  planItemId: 'block',
  plannedSeconds: 3000,
  serverTime: '2027-01-13T10:00:00Z',
  sessionDate: '2027-01-12',
  startedAt: '2027-01-12T08:00:00Z',
  status: 'COMPLETED',
  taskId: null,
  taskTitle: null,
}

test('sessions are listed by day, the newest day first, days without sessions are left out', () => {
  const day = { actualSeconds: 3000, completedSessions: 1, plannedSeconds: 18_000 }
  const days = toSessionDays({
    days: ['2027-01-11', '2027-01-12', '2027-01-13'].map((date) => ({ ...day, date })),
    planItems: [
      {
        actualSeconds: 3000,
        date: '2027-01-12',
        detail: null,
        durationSeconds: 3000,
        endTime: '09:50',
        id: 'block',
        startTime: '09:00',
        status: 'DONE',
        taskId: null,
        title: 'Client proposal',
        type: 'FOCUS',
      },
    ],
    sessions: [
      { ...session, id: 'now', planItemId: null, sessionDate: '2027-01-13', taskTitle: 'Write the brief' },
      session,
      { ...session, id: 'free', planItemId: null },
    ],
    today: new Date(2027, 0, 13),
  })

  expect(days.map(({ rows, title }) => [title, rows.map((row) => row.title)])).toEqual([
    ['Wednesday, 13 January, today', ['Write the brief']],
    ['Tuesday, 12 January', ['Client proposal', undefined]],
  ])
})

test('the summary counts completed sessions', () => {
  expect(toWeekSummary([session, { status: 'ENDED_EARLY' }])).toBe('2 sessions, 1 completed.')
  expect(toWeekSummary([session])).toBe('1 session, 1 completed.')
})
