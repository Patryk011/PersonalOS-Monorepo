import { expect, test } from 'vitest'

import type { ITimerInput, TFocusSession } from '@hooks/useFocusTimer/useFocusTimer.types'
import { toTimer } from '@hooks/useFocusTimer/useFocusTimer.utils'

import {
  toCountdown,
  toNote,
  toStatusText,
  toTicks,
} from '@views/PomodoroView/sections/SessionTimer/SessionTimer.utils'

const session: TFocusSession = {
  actualSeconds: 0,
  endedAt: null,
  id: 'session',
  kind: 'WORK',
  note: null,
  pausedAt: null,
  pausedSeconds: 0,
  planItemId: null,
  plannedSeconds: 3000,
  serverTime: '2027-01-13T10:00:00Z',
  sessionDate: '2027-01-13',
  startedAt: '2027-01-13T10:00:00Z',
  status: 'RUNNING',
  taskId: null,
  taskTitle: null,
}

const timerAt = (time: string, activeSession: null | TFocusSession, input: Partial<ITimerInput> = {}) =>
  toTimer({
    clockOffset: 0,
    now: Date.parse(`2027-01-13T${time}Z`),
    overview: { activeSession, todayCompletedSessions: 3, todayPlannedSessions: 6 },
    workSeconds: 3000,
    ...input,
  })

test('a running session counts down by the clock of the server', () => {
  const timer = timerAt('10:17:00', session, { clockOffset: 60_000 })

  expect(timer).toMatchObject({ elapsedSeconds: 1080, remainingSeconds: 1920, stage: 'running' })
  expect(toCountdown(timer.remainingSeconds)).toBe('32:00')
  expect(toStatusText(timer)).toBe('Session 4 of 6')
  expect(toNote(timer, 'Europe/Warsaw')).toBe('left, ends at 11:50')
})

test('paused time is not counted', () => {
  const paused = timerAt('10:40:00', { ...session, pausedAt: '2027-01-13T10:18:00Z', status: 'PAUSED' })
  const resumed = timerAt('10:28:00', { ...session, pausedSeconds: 600 })

  expect(paused).toMatchObject({ remainingSeconds: 1920, stage: 'paused' })
  expect(toNote(paused, 'Europe/Warsaw')).toBe('Paused at 11:18. Paused time is not counted.')
  expect(resumed).toMatchObject({ remainingSeconds: 1920, stage: 'running' })
})

test('a session left open stops at its planned time', () => {
  expect(timerAt('14:00:00', session)).toMatchObject({ elapsedSeconds: 3000, remainingSeconds: 0 })
})

test('a finished session, a break and the next session are named', () => {
  const finished = { number: 4, session: { ...session, actualSeconds: 1080, status: 'ENDED_EARLY' as const } }

  expect(toStatusText(timerAt('10:18:00', null, { finished }))).toBe('Session 4 of 6 ended early')
  expect(toStatusText(timerAt('10:02:00', { ...session, kind: 'BREAK' }))).toBe('Break, sessions done: 3 of 6')
  expect(toStatusText({ isEndedEarly: false, plannedCount: 0, sessionNumber: 1, stage: 'ready' })).toBe('Session 1')
  expect(toNote(timerAt('10:00:00', null), 'Europe/Warsaw')).toBe('Ends at 11:50 if you start now')
})

test('the scale under the bar is in minutes', () => {
  expect(toTicks(3000)).toEqual([0, 10, 20, 30, 40, 50])
})
