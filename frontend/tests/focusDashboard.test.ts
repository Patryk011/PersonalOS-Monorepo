import { expect, test } from 'vitest'

import { toRecentDetail } from '@views/FocusDashboardView/sections/RecentSessions/RecentSessions.utils'
import { toColumns, toWeekText } from '@views/FocusDashboardView/sections/WeekChart/WeekChart.utils'

test('the chart shows the last seven days, days to come show their plan', () => {
  const day = { completedSessions: 0, plannedSeconds: 18_000 }
  const columns = toColumns({
    days: [
      { ...day, actualSeconds: 99_000, date: '2027-01-10' },
      { ...day, actualSeconds: 36_000, date: '2027-01-11' },
      { ...day, actualSeconds: 9000, date: '2027-01-12' },
      ...['13', '14', '15', '16', '17'].map((date) => ({ ...day, actualSeconds: 0, date: `2027-01-${date}` })),
    ],
    today: '2027-01-13',
  })

  expect(columns).toHaveLength(7)
  expect(columns[0]).toMatchObject({ actualPercent: 100, duration: '10 h', heightPercent: 100, name: 'Mon' })
  expect(columns[1]).toMatchObject({ actualPercent: 50, duration: '2 h 30 min', heightPercent: 50, kind: 'Actual' })
  expect(columns[2]).toMatchObject({ duration: '0 min', kind: 'Actual' })
  expect(columns[3]).toMatchObject({ duration: '5 h', kind: 'Planned' })
})

test('the week is compared with its plan only when there is one', () => {
  expect(toWeekText({ weekActualSeconds: 43_080, weekPlannedSeconds: 108_000 })).toBe(
    '11 h 58 min of 30 h planned, 40%.',
  )
  expect(toWeekText({ weekActualSeconds: 3000, weekPlannedSeconds: 0 })).toBe('50 min, nothing planned.')
})

test('a recent session names its day unless it was today', () => {
  const session = { actualSeconds: 3000, date: '2027-01-12', status: 'COMPLETED' } as const

  expect(toRecentDetail(session, '2027-01-12')).toBe('Actual 50 min, completed')
  expect(toRecentDetail(session, '2027-01-13')).toBe('Actual 50 min, completed, Tuesday')
})
