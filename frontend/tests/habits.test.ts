import { expect, test } from 'vitest'

import { toScheduleText } from '@utils/toScheduleText/toScheduleText'

import type { THabit, THabitDayStatus } from '@hooks/api/habits/useHabits/useHabits.types'
import { toNextMark } from '@hooks/api/habits/useHabits/useHabits.utils'

import { readHabit, validateHabit } from '@views/HabitsView/sections/HabitForm/HabitForm.utils'

const habit: THabit = {
  bestStreak: 0,
  currentStreak: 0,
  days: [],
  id: 'habit',
  name: 'Read',
  scheduledDays: [1, 2, 3, 4, 5, 6, 7],
  source: 'MANUAL',
  startDate: '2027-01-01',
}

const readMarks = (source: THabit['source']) =>
  (['PENDING', 'MISSED', 'DONE', 'SKIPPED', 'OFF'] satisfies Array<THabitDayStatus>).map((status) =>
    toNextMark({ ...habit, source }, { date: '2027-01-13', status }),
  )

test('a tap goes from done to skipped to clear, and a habit that counts itself can only be skipped', () => {
  expect(readMarks('MANUAL')).toEqual(['DONE', 'DONE', 'SKIPPED', null, undefined])
  expect(readMarks('WORKOUT')).toEqual(['SKIPPED', 'SKIPPED', undefined, null, undefined])
})

test('the schedule follows the first day of the week', () => {
  expect(toScheduleText([1, 2, 3, 4, 5, 6, 7], 'MONDAY')).toBe('Every day')
  expect(toScheduleText([1, 7], 'MONDAY')).toBe('Mon, Sun')
  expect(toScheduleText([1, 7], 'SUNDAY')).toBe('Sun, Mon')
})

test('a habit needs a name and a day, and keeps its source when it is edited', () => {
  const data = new FormData()
  data.set('name', '  Train ')
  data.append('days', '5')
  data.append('days', '1')
  data.set('source', 'MANUAL')

  expect(readHabit(data)).toEqual({ name: 'Train', scheduledDays: [1, 5], source: 'MANUAL' })
  expect(readHabit(data, { ...habit, source: 'WORKOUT' }).source).toBe('WORKOUT')
  expect(validateHabit(readHabit(data))).toBeUndefined()
  expect(Object.keys(validateHabit({ name: '', scheduledDays: [], source: 'MANUAL' }) ?? {})).toEqual([
    'name',
    'scheduledDays',
  ])
})
