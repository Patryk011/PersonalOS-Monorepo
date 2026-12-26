import { expect, test } from 'vitest'

import { findDayError, readDay, toDayText, toRangeText } from '@views/PlannerView/sections/DayWriter/DayWriter.utils'

const read = (text: string) => readDay(text, '09:00').map((item) => `${toRangeText(item)} ${item.title}`)

test('each thing lasts until the next one starts', () => {
  expect(read('8:00 Wake up\n9:00 Work\n17:30 Gym')).toEqual([
    '08:00–08:15 Wake up',
    '09:00–17:30 Work',
    '17:30–18:30 Gym',
  ])
})

test('things without a time follow the previous one', () => {
  expect(read('pobudka 8:00, później praca, siłownia')).toEqual([
    '08:00–08:15 Pobudka',
    '08:15–09:15 Praca',
    '09:15–10:15 Siłownia',
  ])
  expect(read('8:00 Email\nCalls\nNotes\n9:00 Work')).toEqual([
    '08:00–08:20 Email',
    '08:20–08:40 Calls',
    '08:40–09:00 Notes',
    '09:00–10:00 Work',
  ])
  expect(read('8:00 Wake up\nBreakfast\n8:45 Work')).toEqual([
    '08:00–08:15 Wake up',
    '08:15–08:45 Breakfast',
    '08:45–09:45 Work',
  ])
})

test('a range sets both ends, numbers in a name stay in the name', () => {
  expect(read('9-17 Work')).toEqual(['09:00–17:00 Work'])
  expect(read('praca od 9 do 17.30')).toEqual(['09:00–17:30 Praca'])
  expect(read('Obiad o 13')).toEqual(['13:00–14:00 Obiad'])
  expect(read('23:00 - 1:00 Night walk')).toEqual(['23:00–01:00 Night walk'])
  expect(read('Run 8 km')).toEqual(['09:00–10:00 Run 8 km'])
})

test('known words set the type', () => {
  expect(readDay('siłownia, medytacja, obiad, focus, zakupy', '09:00').map(({ type }) => type)).toEqual([
    'WORKOUT',
    'MEDITATION',
    'BREAK',
    'FOCUS',
    'TASK',
  ])
})

test('what is left after a failed save reads back the same', () => {
  const items = readDay('8:00 Wake up\n9:00 Work\nGym', '09:00')
  expect(readDay(toDayText(items), '12:00')).toEqual(items)
})

test('a time without a name is asked about', () => {
  expect(findDayError(readDay('8:00', '09:00'))).toBe('Write what happens at 08:00')
  expect(findDayError(readDay(' \n', '09:00'))).toBe('Write at least one thing')
})
