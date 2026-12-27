import { expect, test } from 'vitest'

import { addDays } from '@utils/addDays/addDays'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { toBars, toBestTimeText } from '@views/FocusStatisticsView/sections/BestTime/BestTime.utils'
import { toDayTitle, toYearText } from '@views/FocusStatisticsView/sections/FocusYear/FocusYear.utils'
import { toTrend, toTrendText } from '@views/FocusStatisticsView/sections/WeeklyTrend/WeeklyTrend.utils'

const from = '2026-01-12'

const toDays = (actualByWeek: Record<number, number>) =>
  Array.from({ length: 371 }, (_, index) => ({
    actualSeconds: actualByWeek[Math.floor(index / 7)] ?? 0,
    completedSessions: 0,
    date: toIsoDay(addDays(new Date(2026, 0, 12), index)),
    plannedSeconds: index >= 364 ? 18_000 : 0,
  }))

const toHours = (secondsByHour: Record<number, number>) =>
  Array.from({ length: 24 }, (_, hour) => ({ actualSeconds: secondsByHour[hour] ?? 0, hour }))

test('the year counts only the days with focus', () => {
  expect(toYearText(toDays({ 50: 3600, 51: 5400 }), from)).toBe(
    '17 h 30 min of focus on 14 days since 12 January 2026.',
  )
})

test('the selected day says when it is today', () => {
  expect(toDayTitle('2027-01-13', '2027-01-13')).toBe('Wednesday, 13 January, today')
  expect(toDayTitle('2027-01-12', '2027-01-13')).toBe('Tuesday, 12 January')
})

test('the trend compares the last eight weeks by the longest one', () => {
  const trend = toTrend(toDays({ 44: 90_000, 45: 9000, 52: 9000 }))

  expect(trend).toHaveLength(8)
  expect(trend[0]).toMatchObject({
    actualPercent: 100,
    duration: 'Actual 17 h 30 min',
    range: '23–29 Nov',
  })
  expect(trend[0]?.widthPercent).toBe(50)
  expect(trend[1]).toMatchObject({ actualPercent: 0, duration: 'Actual 0 min', widthPercent: 0 })
  expect(trend[5]).toMatchObject({ range: '28 Dec–3 Jan' })
  expect(trend[7]).toMatchObject({
    actualPercent: 50,
    range: '11–17 Jan',
    widthPercent: 100,
  })
})

test('the average is taken from the week before this one', () => {
  expect(toTrendText(toDays({ 51: 13_740, 52: 60 }))).toBe('Last week you averaged 3 h 49 min a day.')
})

test('the best time is the three hours in a row with the most focus', () => {
  expect(toBestTimeText(toHours({ 10: 15, 11: 9, 13: 12, 14: 11, 15: 7, 16: 6, 17: 3, 20: 4, 8: 16, 9: 17 }))).toBe(
    '48% of your focus happens from 08:00 to 11:00.',
  )
  expect(toBestTimeText(toHours({ 9: 60 }))).toBe('100% of your focus happens from 09:00 to 10:00.')
  expect(toBestTimeText(toHours({ 22: 60, 23: 60 }))).toBe('100% of your focus happens from 22:00 to 00:00.')
})

test('the hours run from 07:00 to 20:00, longer when there is focus outside of them', () => {
  const day = toBars(toHours({ 20: 6000, 8: 3000 }))
  expect(day.bars).toHaveLength(14)
  expect(day.bars[1]).toMatchObject({ duration: '50 min', heightPercent: 50, time: '08:00' })
  expect(day.labels).toEqual(['07:00', '09:00', '11:00', '13:00', '15:00', '17:00', '19:00'])

  const evening = toBars(toHours({ 1: 60, 23: 60 }))
  expect(evening.bars).toHaveLength(24)
  expect(evening.labels).toEqual(['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'])
  expect(toBars(toHours({ 21: 60 })).labels).toEqual(['07:00', '10:00', '13:00', '16:00', '19:00'])
})
