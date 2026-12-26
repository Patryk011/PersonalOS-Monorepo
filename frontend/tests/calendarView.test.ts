import { expect, test } from 'vitest'

import type { TPlanItem } from '@hooks/usePlanner/usePlanner.types'

import { findTabs } from '@components/AppShell/AppShell.utils'

import { findWeekStart, toCalendarDays } from '@views/CalendarView/CalendarView.utils'
import { toggleTypes } from '@views/CalendarView/sections/CalendarFilters/CalendarFilters.utils'
import { toWeekTitle } from '@views/CalendarView/sections/Week/Week.utils'

const planItem = (type: TPlanItem['type']): TPlanItem => ({
  actualSeconds: null,
  date: '2027-03-28',
  detail: null,
  durationSeconds: 3600,
  endTime: '10:00',
  id: type,
  startTime: '09:00',
  status: 'PLANNED',
  taskId: null,
  title: type,
  type,
})

const toPlainTitle = (from: Date, to: Date) => toWeekTitle(from, to).replace(/\s/g, ' ')

test('a week starts on the day from the settings', () => {
  const sunday = new Date(2027, 0, 17)
  expect(findWeekStart(sunday, 'MONDAY')).toEqual(new Date(2027, 0, 11))
  expect(findWeekStart(sunday, 'SUNDAY')).toEqual(sunday)
  expect(findWeekStart(new Date(2027, 0, 1), 'MONDAY')).toEqual(new Date(2026, 11, 28))
})

test('a week title names the months and years only when they differ', () => {
  expect(toPlainTitle(new Date(2027, 0, 11), new Date(2027, 0, 17))).toMatch(/^11 ?– ?17 January 2027$/)
  expect(toPlainTitle(new Date(2026, 11, 28), new Date(2027, 0, 3))).toBe('28 December 2026 – 3 January 2027')
})

test('the week of a clock change has seven days, and hidden types are left out', () => {
  const items = [planItem('FOCUS'), planItem('BREAK')]
  const days = toCalendarDays({
    calendar: { days: [{ date: '2027-03-28', items }], from: '2027-03-22', to: '2027-03-28' },
    from: new Date(2027, 2, 22),
    hiddenTypes: ['BREAK'],
    to: new Date(2027, 2, 28),
    today: new Date(2027, 2, 28),
  })

  expect(days.map(({ date }) => date)).toHaveLength(7)
  expect(days.at(-1)).toMatchObject({ date: '2027-03-28', isToday: true, items: [{ id: 'FOCUS' }] })
})

test('a filter hides its types and shows them again', () => {
  expect(toggleTypes(['TASK', 'BREAK'], ['FOCUS'])).toEqual(['FOCUS', 'TASK', 'BREAK'])
  expect(toggleTypes(['TASK', 'BREAK'], ['FOCUS', 'TASK', 'BREAK'])).toEqual(['FOCUS'])
})

test('pages of a module get tabs, the Dashboard and a single page do not', () => {
  expect(findTabs('/calendar').map(({ label }) => label)).toEqual(['Daily Planner', 'Calendar'])
  expect(findTabs('/dashboard')).toEqual([])
  expect(findTabs('/settings')).toEqual([])
})
