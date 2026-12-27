import { expect, test } from 'vitest'

import { addDays } from '@utils/addDays/addDays'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { toSummary } from '@components/FocusHistory/FocusHistory.utils'

const days = Array.from({ length: 84 }, (_, index) => ({
  actualSeconds: index < 2 ? 5400 : 0,
  completedSessions: 0,
  date: toIsoDay(addDays(new Date(2026, 9, 26), index)),
  plannedSeconds: 18_000,
}))

test('days that have not come yet are not counted', () => {
  expect(toSummary(days, '2026-10-28')).toBe('3 h of focus on 2 of 3 days.')
})
