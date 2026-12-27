import { expect, test } from 'vitest'

import { countElapsed } from '@utils/countElapsed/countElapsed'
import { toMeditationStatus } from '@utils/toMeditationStatus/toMeditationStatus'

import type { IMeditationRecords, TMeditationSession } from '@hooks/useMeditation/useMeditation.types'
import { findEntry, findNextTime, toMeditationDays } from '@hooks/useMeditation/useMeditation.utils'

import {
  isFirstMeditation,
  toFirstTitle,
  toTotalText,
} from '@views/MeditationDashboardView/MeditationDashboardView.utils'
import { toHalfText } from '@views/MeditationDashboardView/sections/TodayMeditation/TodayMeditation.utils'
import { toWeekText } from '@views/MeditationDashboardView/sections/WeekMeditation/WeekMeditation.utils'
import {
  toDayTitle,
  toEntryResult,
  toEntryTitle,
} from '@views/MeditationHistoryView/sections/HistoryList/HistoryList.utils'
import { toMonthText } from '@views/MeditationHistoryView/sections/HistoryMonth/HistoryMonth.utils'
import { toSavedText } from '@views/MeditationSessionView/sections/SavedSession/SavedSession.utils'

type TItem = IMeditationRecords['calendarDays'][number]['items'][number]

const session: TMeditationSession = {
  actualSeconds: 1200,
  endedAt: '2027-01-13T06:20:00Z',
  id: 'morning',
  note: 'Slept well.',
  pausedAt: null,
  pausedSeconds: 0,
  planItemId: null,
  plannedSeconds: 1200,
  serverTime: '2027-01-13T10:00:00Z',
  sessionDate: '2027-01-13',
  startedAt: '2027-01-13T06:00:00Z',
  status: 'COMPLETED',
  timeOfDay: 'MORNING',
}

const item: TItem = {
  actualSeconds: null,
  date: '2027-01-13',
  detail: null,
  durationSeconds: 1200,
  endTime: '21:50',
  id: 'evening',
  startTime: '21:30',
  status: 'PLANNED',
  taskId: null,
  title: 'Meditation',
  type: 'MEDITATION',
}

const entriesOf = (items: ReadonlyArray<TItem>, sessions: ReadonlyArray<TMeditationSession>) =>
  toMeditationDays({ calendarDays: [{ date: '2027-01-13', items: [...items] }], sessions }, 'Europe/Warsaw').at(0)
    ?.entries ?? []

const timeOf = (change: Partial<TItem>) => entriesOf([{ ...item, ...change }], []).at(0)?.timeOfDay

const at = (time: string) => Date.parse(`2027-01-13T${time}Z`)

test('a day joins its sessions with what was only planned', () => {
  const entries = entriesOf([{ ...item, type: 'FOCUS' }, item], [session, { ...session, sessionDate: '2027-01-12' }])

  expect(entries.map(({ id, kind, startTime }) => [id, kind, startTime])).toEqual([
    ['morning', 'actual', '07:00'],
    ['evening', 'planned', '21:30'],
  ])
})

test('a recorded session takes the place of its plan, a cancelled one does not', () => {
  const evening: TMeditationSession = { ...session, id: 'late', planItemId: 'evening', timeOfDay: 'EVENING' }

  expect(entriesOf([item], [evening]).map(({ id }) => id)).toEqual(['late'])
  expect(entriesOf([item], [{ ...evening, status: 'CANCELLED' }]).map(({ id }) => id)).toEqual(['evening'])
})

test('a planned meditation is morning or evening by its name, then by its time', () => {
  expect(timeOf({ startTime: '14:59' })).toBe('MORNING')
  expect(timeOf({ startTime: '15:00' })).toBe('EVENING')
  expect(timeOf({ startTime: '12:00', title: 'Evening meditation' })).toBe('EVENING')
  expect(timeOf({ startTime: '16:00', title: 'Late morning sit' })).toBe('MORNING')
})

test('several sessions of one time of day add up', () => {
  const entries = entriesOf([], [session, { ...session, id: 'second', startedAt: '2027-01-13T05:30:00Z' }])

  expect(findEntry(entries, 'MORNING')).toMatchObject({ actualSeconds: 2400, startTime: '06:30' })
  expect(findEntry(entries, 'EVENING')).toBeUndefined()
})

test('the morning comes first until it is done, skipped or over', () => {
  const morning = { ...item, startTime: '07:00' }

  expect(findNextTime(entriesOf([morning], []), 600)).toBe('MORNING')
  expect(findNextTime([], 600)).toBe('MORNING')
  expect(findNextTime(entriesOf([morning], [session]), 600)).toBe('EVENING')
  expect(findNextTime(entriesOf([{ ...morning, status: 'SKIPPED' }], []), 600)).toBe('EVENING')
  expect(findNextTime(entriesOf([morning], []), 900)).toBe('EVENING')
})

test('the status says what happened to a session', () => {
  expect(toMeditationStatus()).toBe('Not planned today')
  expect(toMeditationStatus(entriesOf([item], []).at(0))).toBe('Planned at 21:30')
  expect(toMeditationStatus(entriesOf([{ ...item, status: 'SKIPPED' }], []).at(0))).toBe('Skipped')
  expect(toMeditationStatus(entriesOf([], [session]).at(0))).toBe('Done at 07:00')
  expect(toMeditationStatus(entriesOf([], [{ ...session, status: 'PAUSED' }]).at(0))).toBe('In progress')
})

test('paused time does not count and a session never runs past its plan', () => {
  expect(countElapsed({ ...session, pausedSeconds: 60 }, at('06:10:00'))).toBe(540)
  expect(countElapsed({ ...session, pausedAt: '2027-01-13T06:05:00Z' }, at('06:10:00'))).toBe(300)
  expect(countElapsed(session, at('09:00:00'))).toBe(1200)
})

test('a saved session names its time and the total of the day', () => {
  const today = entriesOf([], [session, { ...session, id: 'evening', timeOfDay: 'EVENING' }])

  expect(toSavedText({ session, timeZone: 'Europe/Warsaw', today })).toBe(
    '20 min, 07:00–07:20. That makes 40 min today.',
  )
})

test('the dashboard says how long each half of the day takes', () => {
  expect(toHalfText()).toBe('Not planned today')
  expect(toHalfText(entriesOf([item], []).at(0))).toBe('Planned at 21:30, 20 min')
  expect(toHalfText(entriesOf([], [session]).at(0))).toBe('Done at 07:00, 20 min')
  expect(toHalfText(entriesOf([], [{ ...session, status: 'RUNNING' }]).at(0))).toBe('In progress')
  expect(toHalfText(entriesOf([], [{ ...session, status: 'SKIPPED' }]).at(0))).toBe('Skipped')
})

test('the week names its skipped session, or counts them', () => {
  const overview = { date: '2027-01-13', weekActualSeconds: 4800, weekCompletedSessions: 4 }
  const skipped = { date: '2027-01-12', entries: entriesOf([{ ...item, status: 'SKIPPED' }], []) }

  expect(toWeekText({ days: [], overview })).toBe('4 sessions, 1 h 20 min.')
  expect(toWeekText({ days: [skipped], overview: { ...overview, weekCompletedSessions: 1 } })).toBe(
    '1 session, 1 h 20 min. Tuesday evening was skipped.',
  )
  expect(toWeekText({ days: [skipped, skipped], overview })).toBe('4 sessions, 1 h 20 min. 2 sessions were skipped.')
})

test('the first meditation is offered until something is planned or done', () => {
  const planned = [{ date: '2027-01-13', entries: entriesOf([item], []) }]

  expect(isFirstMeditation([{ date: '2027-01-13', entries: [] }], 0)).toBe(true)
  expect(isFirstMeditation(planned, 0)).toBe(false)
  expect(isFirstMeditation([], 5)).toBe(false)
  expect(toFirstTitle(1200)).toBe('Sit for 20 minutes')
  expect(toTotalText('142 h 20 min', 427)).toBe('142 h 20 min in total, over 427 sessions.')
})

test('the history names each day, time and result', () => {
  const rowsOf = (entries: ReturnType<typeof entriesOf>) =>
    entries.map((entry) => [toEntryTitle(entry), toEntryResult(entry)])

  expect(toDayTitle('2027-01-13', '2027-01-13')).toBe('Wednesday, 13 January, today')
  expect(toDayTitle('2027-01-12', '2027-01-13')).toBe('Tuesday, 12 January')
  expect(rowsOf(entriesOf([item], [session]))).toEqual([
    ['Morning, 07:00', '20 min'],
    ['Evening, 21:30', 'Planned'],
  ])
  expect(rowsOf(entriesOf([{ ...item, status: 'SKIPPED' }], [{ ...session, status: 'PAUSED' }]))).toEqual([
    ['Morning, 07:00', 'In progress'],
    ['Evening', 'Skipped'],
  ])
})

test('a month counts only finished sessions', () => {
  const days = [{ date: '2027-01-13', entries: entriesOf([item], [session]) }]

  expect(toMonthText(days, '2027-01-13')).toBe('1 session so far, 20 min')
  expect(toMonthText([...days, ...days], '2027-02-01')).toBe('2 sessions, 40 min')
})
