import { expect, test } from 'vitest'

import type { TActiveSession } from '@hooks/api/dashboard/useDashboard/useDashboard.types'

import { toNow, toTimeNote } from '@views/DashboardView/sections/NowCard/NowCard.utils'

const session: TActiveSession = {
  id: 'session',
  kind: 'FOCUS_WORK',
  pausedAt: null,
  pausedSeconds: 0,
  plannedSeconds: 3000,
  plannedSessionsToday: 6,
  serverTime: '2027-01-13T10:18:00Z',
  sessionNumber: 4,
  startedAt: '2027-01-13T10:00:00Z',
  status: 'RUNNING',
  taskId: 'task',
  taskTitle: 'Finish client proposal',
}

test('names the running session', () => {
  expect(toNow(session)).toMatchObject({ status: 'Now, focus session 4 of 6', title: 'Finish client proposal' })
  expect(toNow({ ...session, plannedSessionsToday: 3 }).status).toBe('Now, focus session 4')
  expect(toNow({ ...session, kind: 'FOCUS_BREAK', taskTitle: null })).toMatchObject({
    status: 'Now, break',
    title: 'Break',
  })
  expect(toNow({ ...session, kind: 'MEDITATION', pausedAt: '2027-01-13T10:18:00Z', taskTitle: null })).toMatchObject({
    status: 'Now, meditation, paused',
    title: 'Meditation',
  })
})

test('shows when the session ends or when it was paused', () => {
  const endsAt = Date.parse('2027-01-13T10:50:00Z')

  expect(toTimeNote(null, endsAt, 'Europe/Warsaw')).toBe('left, ends at 11:50')
  expect(toTimeNote('2027-01-13T10:18:00Z', endsAt, 'Europe/Warsaw')).toBe('Paused at 11:18')
})
