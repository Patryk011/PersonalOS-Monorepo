import { expect, test } from 'vitest'

import { addDays } from '@utils/addDays/addDays'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { toLevel, toMonths, toSummary, toWeekdays } from '@views/PomodoroView/sections/FocusHistory/FocusHistory.utils'

const days = Array.from({ length: 84 }, (_, index) => ({
  actualSeconds: index < 2 ? 5400 : 0,
  completedSessions: 0,
  date: toIsoDay(addDays(new Date(2026, 9, 26), index)),
  plannedSeconds: 18_000,
}))

test('a day gets darker with every 100 minutes, up to 5 hours', () => {
  expect([0, 60, 5999, 6000, 12_000, 17_999, 18_000, 50_000].map(toLevel)).toEqual([0, 1, 1, 2, 3, 3, 4, 4])
})

test('months are named where they start, unless the names would touch', () => {
  expect(toMonths(days)).toEqual([
    { column: 2, month: 'Nov' },
    { column: 7, month: 'Dec' },
    { column: 11, month: 'Jan' },
  ])
  expect(toWeekdays(days).map(({ name }) => name)).toEqual(['Mon', '', 'Wed', '', 'Fri', '', 'Sun'])
})

test('days that have not come yet are not counted', () => {
  expect(toSummary(days, '2026-10-28')).toBe('3 h of focus on 2 of 3 days.')
})
