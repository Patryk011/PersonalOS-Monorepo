import { expect, test } from 'vitest'

import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { findReviewedWeek } from '@hooks/useWeeklyReview/useWeeklyReview.utils'

import { toBars } from '@components/ColumnChart/ColumnChart.utils'

import { toSteps } from '@views/WeeklyReviewView/sections/ReviewFlow/ReviewFlow.utils'
import { toFocusText } from '@views/WeeklyReviewView/sections/WeekNumbers/WeekNumbers.utils'

const findWeek = (day: string, weekStartsOn: 'MONDAY' | 'SUNDAY') =>
  toIsoDay(findReviewedWeek(new Date(`${day}T00:00`), weekStartsOn))

test('reviews the last full week, or the current one on its last day', () => {
  expect(findWeek('2027-01-13', 'MONDAY')).toBe('2027-01-04')
  expect(findWeek('2027-01-17', 'MONDAY')).toBe('2027-01-11')
  expect(findWeek('2027-01-18', 'MONDAY')).toBe('2027-01-11')
  expect(findWeek('2027-01-16', 'SUNDAY')).toBe('2027-01-10')
})

test('describes the week of focus', () => {
  expect(toFocusText({ focusActualSeconds: 96000, focusCompletedSessions: 32, focusPlannedSeconds: 100800 })).toBe(
    '26 h 40 min of 28 h planned, in 32 sessions. That is 3 h 49 min a day on average.',
  )
  expect(toFocusText({ focusActualSeconds: 0, focusCompletedSessions: 0, focusPlannedSeconds: 0 })).toBe('0 min.')
})

test('names the week and the day the priorities appear on', () => {
  const steps = toSteps({ nextWeekStart: '2027-01-11', weekEnd: '2027-01-10', weekStart: '2027-01-04' })

  expect(steps[0]?.position).toBe('4–10 January, step 1 of 3')
  expect(steps[2]?.description).toBe('They will appear in your planner on Monday, 11 January.')
})

test('scales columns to the highest actual or planned value', () => {
  const bars = toBars([
    { actual: 50, id: 'a', label: '', planned: 100, value: '' },
    { actual: 80, id: 'b', label: '', planned: 20, value: '' },
    { actual: 0, id: 'c', label: '', value: '' },
  ])

  expect(bars.map(({ actualPercent, heightPercent }) => [actualPercent, heightPercent])).toEqual([
    [50, 100],
    [100, 80],
    [0, 0],
  ])
})
