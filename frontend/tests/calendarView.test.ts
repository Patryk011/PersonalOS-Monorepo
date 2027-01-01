import { expect, test } from 'vitest'

import { findWeekStart } from '@utils/findWeekStart/findWeekStart'
import { toWeekTitle } from '@utils/toWeekTitle/toWeekTitle'

import type { TPayment } from '@hooks/api/calendar/useCalendar/useCalendar.types'
import type { TPlanItem } from '@hooks/api/planItems/usePlanner/usePlanner.types'

import { findTabs } from '@organisms/ModuleTabs/ModuleTabs.utils'

import { toCalendarDays } from '@views/CalendarView/CalendarView.utils'
import { toPaymentTexts } from '@views/CalendarView/sections/Agenda/Agenda.utils'
import { toggleTypes } from '@views/CalendarView/sections/CalendarFilters/CalendarFilters.utils'
import { findGridEnd } from '@views/CalendarView/sections/Month/Month.utils'
import { toDayMarks } from '@views/CalendarView/sections/MonthGrid/MonthGrid.utils'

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

const payment = (status: TPayment['status'], sourceType: TPayment['sourceType'] = 'EXPENSE'): TPayment => ({
  confirmedAmount: null,
  confirmedDate: null,
  confirmedTransactionId: null,
  dueDate: '2027-03-28',
  id: status,
  plannedAmount: { amountMinor: 21_000, currency: 'PLN' },
  sourceId: 'source',
  sourceType,
  status,
  title: 'Electricity',
  yearMonth: '2027-03',
})

const toPlainTitle = (from: Date, to: Date) => toWeekTitle(from, to).replace(/\s/g, ' ')

const toTexts = (items: ReadonlyArray<TPlanItem>) =>
  toDayMarks({ items, payments: [] }).marks.map(({ kind, text }) => [kind, text])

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
  const payments = [payment('PLANNED'), payment('SKIPPED')]
  const days = toCalendarDays({
    calendar: { days: [{ date: '2027-03-28', items, payments }], from: '2027-03-22', to: '2027-03-28' },
    from: new Date(2027, 2, 22),
    hiddenTypes: ['BREAK'],
    to: new Date(2027, 2, 28),
    today: new Date(2027, 2, 28),
  })

  expect(days.map(({ date }) => date)).toHaveLength(7)
  expect(days.at(-1)).toMatchObject({
    date: '2027-03-28',
    isToday: true,
    items: [{ id: 'FOCUS' }],
    payments: [{ id: 'PLANNED' }],
  })
})

test('a filter hides its types and shows them again', () => {
  expect(toggleTypes(['TASK', 'BREAK'], ['FOCUS'])).toEqual(['FOCUS', 'TASK', 'BREAK'])
  expect(toggleTypes(['TASK', 'BREAK'], ['FOCUS', 'TASK', 'BREAK'])).toEqual(['FOCUS'])
})

test('pages of a module get tabs, the Dashboard and a single page do not', () => {
  expect(findTabs('/calendar').map(({ label }) => label)).toEqual([
    'Daily Planner',
    'Habits',
    'Calendar',
    'Weekly Review',
    'Monthly Review',
  ])
  expect(findTabs('/dashboard')).toEqual([])
  expect(findTabs('/settings')).toEqual([])
})

test('a month ends with the last day of its last week', () => {
  expect(findGridEnd(new Date(2026, 11, 28), new Date(2027, 0, 13))).toEqual(new Date(2027, 0, 31))
  expect(findGridEnd(new Date(2027, 1, 1), new Date(2027, 1, 13))).toEqual(new Date(2027, 1, 28))
  expect(findGridEnd(new Date(2027, 1, 28), new Date(2027, 2, 13))).toEqual(new Date(2027, 3, 3))
})

test('a day in the month adds up focus, names the rest and cuts a long list', () => {
  const focus = planItem('FOCUS')

  expect(toTexts([focus, focus, planItem('BREAK')])).toEqual([['planned', '2 h']])
  expect(toTexts([{ ...focus, actualSeconds: 3000, status: 'DONE' }, focus])).toEqual([['actual', '50 min']])
  expect(toTexts([{ ...focus, status: 'SKIPPED' }, planItem('WORKOUT')])).toEqual([['planned', 'WORKOUT']])
  expect(
    toDayMarks({
      items: [focus, ...Array.from({ length: 3 }, () => planItem('TASK'))],
      payments: [payment('CONFIRMED')],
    }),
  ).toMatchObject({
    marks: [{ text: '1 h' }, { kind: 'actual', text: 'Electricity' }, { text: 'TASK' }],
    moreCount: 2,
  })
})

test('a payment shows its planned amount until it is confirmed', () => {
  expect(toPaymentTexts(payment('PLANNED'))).toEqual({ detail: 'Planned', title: 'Electricity, 210.00 PLN' })
  expect(toPaymentTexts(payment('PLANNED', 'INCOME')).detail).toBe('Planned income')
  expect(toPaymentTexts(payment('CONFIRMED'))).toEqual({ detail: 'Confirmed', title: 'Electricity' })
})
