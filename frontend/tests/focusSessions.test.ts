import { expect, test } from 'vitest'

import type { TFocusSession } from '@hooks/api/focusSessions/useFocusSessions/useFocusSessions.types'

import {
  toFirstDraft,
  toNewSession,
  toSessionChange,
  toSessionLinks,
  toSessionNote,
  validateSession,
} from '@views/FocusSessionsView/sections/SessionForm/SessionForm.utils'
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
  planItemTitle: 'Focus sessions 1–4',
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

test('saving an edited session sends only what was changed', () => {
  const row = { session: { ...session, actualSeconds: 1834, note: 'Phone call' }, title: 'Client proposal' }
  const first = toFirstDraft({
    from: new Date(2027, 0, 11),
    row,
    timeZone: 'Europe/Warsaw',
    today: null,
    workSeconds: 0,
  })
  const links = toSessionLinks({ planItems: [], tasks: [] }, row)

  expect(first).toEqual({ date: '2027-01-12', linkId: 'block', minutes: 30, note: 'Phone call', startTime: '09:00' })
  expect(links).toEqual([{ id: 'block', planItemId: 'block', taskId: undefined, title: 'Client proposal' }])
  expect(toSessionChange(first, first, links)).toEqual({})
  expect(toSessionChange({ ...first, linkId: '', minutes: 45, note: ' ' }, first, links)).toEqual({
    actualSeconds: 2700,
    clearPlanItem: true,
    clearTask: true,
    note: '',
    planItemId: undefined,
    taskId: undefined,
  })
  expect(toSessionNote({ ...session, actualSeconds: 1834, status: 'ENDED_EARLY' })).toBe(
    'Tuesday, 12 January. Ended early after 30 min.',
  )
})

test('a past session starts in the shown week and has to end before now', () => {
  const input = { today: new Date(2027, 0, 13), workSeconds: 3000 }
  const draft = toFirstDraft({ ...input, from: new Date(2027, 0, 11) })

  expect(draft).toMatchObject({ date: '2027-01-13', minutes: 50 })
  expect(toFirstDraft({ ...input, from: new Date(2027, 0, 4) }).date).toBe('2027-01-04')
  expect(validateSession(draft, '2027-01-13T11:00')).toEqual({ startTime: 'Choose a time' })
  expect(validateSession({ ...draft, startTime: '10:10' }, '2027-01-13T11:00')).toBeUndefined()
  expect(validateSession({ ...draft, startTime: '10:11' }, '2027-01-13T11:00')).toEqual({
    startTime: 'The session has to end before now',
  })
  expect(toNewSession({ ...draft, startTime: '10:10' }, [])).toMatchObject({
    actualSeconds: 3000,
    plannedSeconds: 3000,
  })
})
