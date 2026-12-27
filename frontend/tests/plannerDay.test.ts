import { expect, test } from 'vitest'

import { findHours } from '@utils/findHours/findHours'
import { placeItems } from '@utils/placeItems/placeItems'
import { toProgressText } from '@utils/toProgressText/toProgressText'

import type { TPlanItem } from '@hooks/api/planItems/usePlanner/usePlanner.types'
import { parseDay } from '@hooks/useSelectedDay/useSelectedDay.utils'

import { toBlockStyle } from '@molecules/PlanBlock/PlanBlock.utils'

import { toDayHref } from '@views/PlannerView/sections/DayBar/DayBar.utils'
import { toOverlapText } from '@views/PlannerView/sections/OverlapNotice/OverlapNotice.utils'

const planItem = (startTime: string, minutes: number): TPlanItem => ({
  actualSeconds: null,
  date: '2027-01-13',
  detail: null,
  durationSeconds: minutes * 60,
  endTime: '',
  id: startTime,
  startTime,
  status: 'PLANNED',
  taskId: null,
  title: `Item at ${startTime}`,
  type: 'TASK',
})

const place = (...items: ReadonlyArray<TPlanItem>) =>
  placeItems(items, 20).map(({ column, columns }) => `${column + 1} of ${columns}`)

test('blocks that follow each other use the full width', () => {
  expect(place(planItem('07:00', 20), planItem('07:20', 40), planItem('08:00', 60))).toEqual([
    '1 of 1',
    '1 of 1',
    '1 of 1',
  ])
})

test('blocks that overlap stand side by side, and a freed column is used again', () => {
  expect(place(planItem('09:00', 180), planItem('09:30', 30), planItem('10:00', 30), planItem('12:00', 60))).toEqual([
    '1 of 2',
    '2 of 2',
    '2 of 2',
    '1 of 1',
  ])
})

test('a very short block is drawn tall enough to read, so the next one moves aside', () => {
  expect(place(planItem('09:00', 5), planItem('09:10', 60))).toEqual(['1 of 2', '2 of 2'])
})

test('the day grows for early and late blocks and ends at midnight', () => {
  expect(findHours(placeItems([], 20)).length).toBe(16)
  const hours = findHours(placeItems([planItem('05:30', 30), planItem('23:30', 120)], 20))
  expect([hours[0], hours.at(-1)]).toEqual([5, 23])
})

test('a block is placed by its time', () => {
  const [placed] = placeItems([planItem('08:00', 90)], 20)
  expect(placed && toBlockStyle(placed, 7 * 60)).toEqual({
    height: 'calc(calc(var(--hour-height) * 1.5) - 2px)',
    left: '0%',
    top: 'calc(var(--hour-height) * 1)',
    width: '100%',
  })
})

test('a block says what happened with it', () => {
  const block = { actualSeconds: null, durationSeconds: 3000 }
  expect(toProgressText({ ...block, status: 'PLANNED' })).toBe('Planned 50 min')
  expect(toProgressText({ ...block, actualSeconds: 1080, status: 'RUNNING' })).toBe('Actual 18 min, planned 50 min')
  expect(toProgressText({ ...block, actualSeconds: 1200, status: 'DONE' })).toBe('Actual 20 min')
  expect(toProgressText({ ...block, status: 'DONE' })).toBe('Done')
  expect(toProgressText({ ...block, status: 'SKIPPED' })).toBe('Skipped')
})

test('an overlap names both items', () => {
  const items = [
    { id: 'a', title: 'Focus sessions 5–6' },
    { id: 'b', title: 'Call the accountant' },
  ]
  expect(toOverlapText({ firstItemId: 'a', overlapSeconds: 2700, secondItemId: 'b' }, items)).toBe(
    'Call the accountant overlaps Focus sessions 5–6 by 45 min.',
  )
})

test('the day in the address is read, and a wrong one is ignored', () => {
  expect(parseDay('2027-01-13')).toEqual(new Date(2027, 0, 13))
  expect(parseDay('tomorrow')).toBeNull()
  expect(parseDay(null)).toBeNull()
})

test('the next and previous day cross months', () => {
  expect(toDayHref(new Date(2027, 0, 31), 1)).toBe('/planner?date=2027-02-01')
  expect(toDayHref(new Date(2027, 0, 1), -1)).toBe('/planner?date=2026-12-31')
})
