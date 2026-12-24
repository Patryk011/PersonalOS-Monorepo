import { expect, test } from 'vitest'

import { findMoment } from '@views/DashboardView/sections/DayTimeline/DayTimeline.utils'

test.each([
  ['10:59', 'later'],
  ['11:00', 'now'],
  ['11:49', 'now'],
  ['11:50', 'earlier'],
])('at %s a session from 11:00 to 11:50 is %s', (now, moment) => {
  expect(findMoment({ plannedSeconds: 3000, startTime: '11:00' }, now)).toBe(moment)
})

test('an item that runs past midnight is still going at 23:59', () => {
  expect(findMoment({ plannedSeconds: 7200, startTime: '23:00' }, '23:59')).toBe('now')
})
