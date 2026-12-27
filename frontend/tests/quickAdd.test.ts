import { expect, test } from 'vitest'

import type { TActiveSession } from '@hooks/api/dashboard/useDashboard/useDashboard.types'

import { toQuickActions } from '@organisms/QuickAdd/QuickAdd.utils'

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
  taskId: null,
  taskTitle: null,
}

const findNotes = (active: TActiveSession) =>
  toQuickActions(active, () => true).flatMap(({ id, note }) => (note ? [`${id}: ${note}`] : []))

test('hides actions of modules that are off', () => {
  const actions = toQuickActions(null, (module) => module !== 'FITNESS')

  expect(actions.map(({ id }) => id)).toEqual(['expense', 'focus', 'meditation', 'task'])
  expect(actions.every(({ note }) => note === undefined)).toBe(true)
})

test('says which session is running', () => {
  expect(findNotes(session)).toEqual(['focus: Session 4 is running'])
  expect(findNotes({ ...session, kind: 'FOCUS_BREAK' })).toEqual(['focus: Break is running'])
  expect(findNotes({ ...session, kind: 'MEDITATION' })).toEqual(['meditation: Session is running'])
})
