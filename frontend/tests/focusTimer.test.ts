import { expect, test } from 'vitest'

import { toCountdown } from '@utils/toCountdown/toCountdown'

import type { IFocusData, ITimerInput, TFocusSession } from '@hooks/useFocusTimer/useFocusTimer.types'
import {
  findNextLink,
  toAlarm,
  toLinkChange,
  toLinks,
  toProgress,
  toTask,
  toTimer,
} from '@hooks/useFocusTimer/useFocusTimer.utils'

import { toNote, toStatusText, toTicks } from '@views/PomodoroView/sections/SessionTimer/SessionTimer.utils'

const session: TFocusSession = {
  actualSeconds: 0,
  endedAt: null,
  id: 'session',
  kind: 'WORK',
  note: null,
  pausedAt: null,
  pausedSeconds: 0,
  planItemId: null,
  planItemTitle: null,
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

const alarmFor = (activeSession: null | TFocusSession) =>
  toAlarm({
    clockOffset: 60_000,
    overview: { activeSession, todayCompletedSessions: 3, todayPlannedSessions: 6 },
  })

test('a running session counts down by the clock of the server', () => {
  const timer = timerAt('10:17:00', session, { clockOffset: 60_000 })

  expect(timer).toMatchObject({ elapsedSeconds: 1080, remainingSeconds: 1920, stage: 'running' })
  expect(toCountdown(timer.remainingSeconds)).toBe('32:00')
  expect(toStatusText(timer)).toBe('Session 4 of 6')
  expect(toNote(timer, 'Europe/Warsaw')).toBe('left, ends at 11:50')
})

test('an alarm is set by the clock of this device and not while paused', () => {
  expect(alarmFor({ ...session, pausedSeconds: 600 })).toEqual({
    endsAt: Date.parse('2027-01-13T10:59:00Z'),
    kind: 'WORK',
  })
  expect(alarmFor({ ...session, pausedAt: '2027-01-13T10:18:00Z' })).toBeUndefined()
  expect(alarmFor(null)).toBeUndefined()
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
  const finished = {
    isTaskDone: false,
    number: 4,
    session: { ...session, actualSeconds: 1080, status: 'ENDED_EARLY' as const },
  }

  expect(toStatusText(timerAt('10:18:00', null, { finished }))).toBe('Session 4 of 6 ended early')
  expect(toStatusText(timerAt('10:02:00', { ...session, kind: 'BREAK' }))).toBe('Break, sessions done: 3 of 6')
  expect(toStatusText({ isEndedEarly: false, plannedCount: 0, sessionNumber: 1, stage: 'ready' })).toBe('Session 1')
  expect(toNote(timerAt('10:00:00', null), 'Europe/Warsaw')).toBe('Ends at 11:50 if you start now')
})

test('the scale under the bar is in minutes', () => {
  expect(toTicks(3000)).toEqual([0, 10, 20, 30, 40, 50])
})

const planItem: IFocusData['planItems'][number] = {
  actualSeconds: null,
  date: '2027-01-13',
  detail: null,
  durationSeconds: 6000,
  endTime: '14:40',
  id: 'afternoon',
  startTime: '13:00',
  status: 'PLANNED',
  taskId: null,
  title: 'Client proposal',
  type: 'FOCUS',
}

const links = toLinks({
  planItems: [
    { ...planItem, id: 'done', status: 'DONE' },
    { ...planItem, durationSeconds: 3600, id: 'morning', startTime: '08:00' },
    { ...planItem, id: 'lunch', startTime: '12:00', type: 'BREAK' },
    { ...planItem, id: 'meeting', startTime: '12:30', type: 'EVENT' },
    planItem,
  ],
  tasks: [
    {
      createdAt: '2027-01-12T10:00:00Z',
      estimatedSeconds: null,
      id: 'task',
      notes: null,
      priorityDate: null,
      priorityRank: null,
      status: 'OPEN',
      title: 'Reply to the landlord',
    },
  ],
})

test('the next session gets the current or next focus block, unless something else is chosen', () => {
  expect(links.map(({ id }) => id)).toEqual(['morning', 'meeting', 'afternoon', 'task'])
  expect(findNextLink(links, 8 * 60 + 59)?.id).toBe('morning')
  expect(findNextLink(links, 9 * 60)?.id).toBe('afternoon')
  expect(findNextLink(links, 18 * 60)).toBeUndefined()
  expect(findNextLink(links, 9 * 60, 'task')).toMatchObject({ taskId: 'task', title: 'Reply to the landlord' })
  expect(findNextLink(links, 9 * 60, '')).toBeUndefined()
})

test('a session keeps the name of its plan item, a break shows what comes next', () => {
  const overview = {
    activeSession: { ...session, planItemId: 'afternoon' },
    todayCompletedSessions: 3,
    todayPlannedSessions: 6,
  }
  const input = { links, nextLink: links[0], overview, planItems: [{ ...planItem, title: 'Proposal' }] }

  expect(toTask(input)).toMatchObject({ linkId: 'afternoon', stage: 'running', title: 'Proposal' })
  expect(toTask({ ...input, overview: { ...overview, activeSession: { ...session, kind: 'BREAK' } } })).toMatchObject({
    linkId: 'morning',
    stage: 'next',
    title: 'Client proposal',
  })
})

test('changing the task of a running session clears the link that is not used any more', () => {
  expect(toLinkChange(links[0])).toMatchObject({ clearPlanItem: false, planItemId: 'morning' })
  expect(toLinkChange(links.at(-1))).toMatchObject({ clearPlanItem: true, clearTask: false, taskId: 'task' })
  expect(toLinkChange()).toMatchObject({ clearPlanItem: true, clearTask: true })
})

test('today shows what was done, what runs now and what is left of the plan', () => {
  const done = { ...session, actualSeconds: 3000, endedAt: '2027-01-13T07:50:00Z', id: 'first' }
  const loaded = { ...session, actualSeconds: 60 }
  const overview = {
    activeSession: loaded,
    date: '2027-01-13',
    recentSessions: [loaded, { ...done, planItemId: 'afternoon' }],
    todayActualSeconds: 3660,
    todayCompletedSessions: 1,
    todayPlannedSeconds: 9000,
    todayPlannedSessions: 3,
    todayRemainingSeconds: 5340,
    weekActualSeconds: 10_860,
    weekCompletedSessions: 3,
    weekFrom: '2027-01-11',
    weekPlannedSeconds: 90_000,
    weekTo: '2027-01-17',
    weekTotalSessions: 5,
  }
  const day = { actualSeconds: 0, completedSessions: 0, date: '2027-01-12', plannedSeconds: 9000 }
  const progress = toProgress({
    days: [day, { ...day, date: '2027-01-13' }],
    overview,
    planItems: [{ ...planItem, id: 'afternoon', title: 'Proposal' }],
    sessions: [
      loaded,
      { ...session, id: 'pause', kind: 'BREAK' },
      { ...done, actualSeconds: 600, id: 'stopped', status: 'ENDED_EARLY' },
      { ...done, status: 'COMPLETED' },
    ],
    timer: timerAt('10:18:00', loaded),
    workSeconds: 3000,
  })

  expect(progress.recent.map(({ actualSeconds, title }) => [title, actualSeconds])).toEqual([
    [undefined, 1080],
    ['Proposal', 3000],
  ])
  expect(progress.slots.map(({ actualSeconds, id, number }) => [id, number, actualSeconds])).toEqual([
    ['first', 1, 3000],
    ['stopped', undefined, 600],
    ['session', 2, 1080],
    ['planned-0', 3, 0],
  ])
  expect(progress.days.map(({ actualSeconds }) => actualSeconds)).toEqual([0, 4680])
  expect(progress).toMatchObject({ todayActualSeconds: 4680, weekActualSeconds: 11_880 })
})
