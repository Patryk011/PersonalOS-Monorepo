import { expect, test } from 'vitest'

import type { ISheetRow } from '@utils/readSheet/readSheet.types'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import {
  describePlan,
  toRange,
  toSheetPlan,
} from '@views/PlannerView/sections/ImportDialog/ImportForm/ImportForm.utils'

const wednesday = new Date(2027, 0, 13)
const columns = ['Date', 'Start', 'End', 'Title', 'Type', 'Details']

const days = (range: ReturnType<typeof toRange>) => [toIsoDay(range.from), toIsoDay(range.to)]

const toRows = (...rows: Array<ISheetRow['cells']>): Array<ISheetRow> =>
  rows.map((cells, index) => ({ cells, number: index + 1 }))

test('a period covers whole weeks, months and years around the day', () => {
  expect(days(toRange(wednesday, 'day', 'MONDAY'))).toEqual(['2027-01-13', '2027-01-13'])
  expect(days(toRange(wednesday, 'week', 'MONDAY'))).toEqual(['2027-01-11', '2027-01-17'])
  expect(days(toRange(wednesday, 'week', 'SUNDAY'))).toEqual(['2027-01-10', '2027-01-16'])
  expect(days(toRange(new Date(2028, 1, 29), 'month', 'MONDAY'))).toEqual(['2028-02-01', '2028-02-29'])
  expect(days(toRange(wednesday, 'year', 'MONDAY'))).toEqual(['2027-01-01', '2027-12-31'])
})

test('dates and times are read as Excel stores them and as text', () => {
  const plan = toSheetPlan(
    toRows(
      ['My week'],
      columns,
      [46400, 0.375, 0.4375, 'Client proposal', 'focus', 'First draft'],
      ['13.01.2027', '9:05', '10:00', 'Email'],
      ['2027-01-16', '23:00', '01:00', 'Night walk', 'Event'],
    ),
    toRange(wednesday, 'week', 'MONDAY'),
  )
  expect(plan).toEqual({
    items: [
      {
        date: '2027-01-13',
        detail: 'First draft',
        durationSeconds: 5400,
        startTime: '09:00',
        title: 'Client proposal',
        type: 'FOCUS',
      },
      { date: '2027-01-13', detail: null, durationSeconds: 3300, startTime: '09:05', title: 'Email', type: 'TASK' },
      {
        date: '2027-01-16',
        detail: null,
        durationSeconds: 7200,
        startTime: '23:00',
        title: 'Night walk',
        type: 'EVENT',
      },
    ],
    outsideCount: 0,
    problems: [],
  })
})

test('rows that cannot be planned are named, empty ones are ignored', () => {
  const plan = toSheetPlan(
    toRows(
      columns,
      ['2027-02-30', '09:00', '10:00', 'No such day'],
      ['2027-01-13', 9, '10:00', 'A number is not a time'],
      ['2027-01-13', '09:00', '09:00', 'No length'],
      ['2027-01-13', '09:00', '10:00', ' '],
      ['2027-01-13', '09:00', '10:00', 'Other', 'Party'],
      [],
      ['', ''],
      ['2027-01-18', '09:00', '10:00', 'Next week'],
    ),
    toRange(wednesday, 'week', 'MONDAY'),
  )
  expect(plan?.problems.map((problem) => problem.split(':')[0])).toEqual(['Row 2', 'Row 3', 'Row 4', 'Row 5', 'Row 6'])
  expect(plan && describePlan(plan)).toEqual([
    '0 items on 0 days ready to import.',
    '1 row outside this period will be left out.',
    '5 rows with a problem will be left out:',
  ])
})

test('only the plan of one day works without dates', () => {
  const rows = toRows(['Start', 'End', 'Title'], ['09:00', '10:00', 'Email'])
  expect(toSheetPlan(rows, toRange(wednesday, 'day', 'MONDAY'))?.items[0]?.date).toBe('2027-01-13')
  expect(toSheetPlan(rows, toRange(wednesday, 'week', 'MONDAY'))).toBeUndefined()
})
