import { expect, test } from 'vitest'

import type { TTrainingWeek } from '@hooks/api/fitness/useTrainingCalendar/useTrainingCalendar.types'
import { countWorkouts, toDayState } from '@hooks/api/fitness/useTrainingCalendar/useTrainingCalendar.utils'

import { weeklyPlanDialogMessages as text } from '@organisms/WeeklyPlanDialog/WeeklyPlanDialog.messages'
import {
  toDayName,
  toNewExercise,
  toTrainingDay,
  toWeekDraft,
  validateWeek,
} from '@organisms/WeeklyPlanDialog/WeeklyPlanDialog.utils'

import { toWeekHeading, toWeekNote } from '@views/TrainingCalendarView/sections/TrainingWeek/TrainingWeek.utils'

const day = (date: string, workoutTitle: null | string, status: 'DONE' | 'PLANNED' | null = null) => ({
  date,
  plannedExercises: [],
  summary: {
    completedWorkoutId: null,
    deloadWeek: false,
    plannedTime: null,
    recoveryDay: !workoutTitle,
    status,
    workoutTitle,
  },
})

const week: TTrainingWeek = {
  deloadWeek: false,
  weekFrom: '2027-01-11',
  weekLoadPercent: 100,
  weekSchedule: [
    day('2027-01-11', 'Lower body', 'DONE'),
    day('2027-01-12', null),
    day('2027-01-13', 'Upper body', 'PLANNED'),
  ],
  weekTo: '2027-01-17',
}

test('a week says how much is planned and whether it is lighter', () => {
  expect(countWorkouts(week.weekSchedule)).toEqual({ done: 1, recovery: 1, workouts: 2 })
  expect(toWeekHeading(week, '2027-01-13')).toBe('11–17 January, this week')
  expect(toWeekHeading({ ...week, deloadWeek: true }, '2027-01-18')).toBe('11–17 January, deload week')
  expect(toWeekNote(week)).toBe('2 workouts, 1 recovery day')
  expect(toWeekNote({ ...week, deloadWeek: true, weekLoadPercent: 60 })).toBe(
    'Same 2 workouts with about 60% of the usual weight. You still train.',
  )
})

test('a planned day in the past is marked as not done', () => {
  expect(toDayState({ status: 'PLANNED' }, false)).toEqual({ kind: 'planned', label: 'Planned' })
  expect(toDayState({ status: 'PLANNED' }, true)).toEqual({ kind: 'skipped', label: 'Not done' })
  expect(toDayState({ status: 'RUNNING' }, false)).toEqual({ kind: 'planned', label: 'In progress' })
  expect(toDayState({ status: 'DONE' }, true)).toEqual({ kind: 'actual', label: 'Done' })
})

test('the plan always has seven days in the order of the user and days without a workout are recovery days', () => {
  const planned = {
    dayOfWeek: 3,
    kind: 'STRENGTH',
    plannedTime: '17:30',
    recoveryDay: false,
    workoutTitle: 'Upper body',
  } as const
  const days = toWeekDraft({ plan: [planned], weekStartsOn: 'SUNDAY' })

  expect(days.map(({ dayOfWeek }) => toDayName(dayOfWeek).slice(0, 3))).toEqual([
    'Sun',
    'Mon',
    'Tue',
    'Wed',
    'Thu',
    'Fri',
    'Sat',
  ])
  expect(days[3]).toEqual({ ...planned, exercises: [] })
  expect(days.filter(({ recoveryDay }) => recoveryDay)).toHaveLength(6)
  expect(toWeekDraft({ plan: [], weekStartsOn: 'MONDAY' })[0]?.dayOfWeek).toBe(1)
})

test('every training day needs a name', () => {
  const [monday] = toWeekDraft({ plan: [], weekStartsOn: 'MONDAY' })
  const training = monday && { ...monday, recoveryDay: false, workoutTitle: ' ' }

  expect(validateWeek(monday ? [monday] : [], text)).toBeUndefined()
  expect(validateWeek(training ? [training] : [], text)).toEqual({ 'name-1': 'Enter a name' })
})

test('planned exercises are checked, sent as numbers and left out of other activities', () => {
  const bench = { ...toNewExercise(), id: 'a', name: ' Bench press ', reps: '6', sets: '4', weight: '67,5' }
  const pullUps = { ...toNewExercise(), id: 'b', name: 'Pull-ups' }
  const training = {
    dayOfWeek: 1,
    exercises: [bench, pullUps],
    kind: 'STRENGTH',
    plannedTime: null,
    recoveryDay: false,
    workoutTitle: 'Upper body',
  } as const
  const wrong = [
    { ...bench, reps: '0', sets: '51', weight: 'heavy' },
    { ...pullUps, name: 'bench press' },
    { ...pullUps, id: 'c', name: '' },
  ]

  expect(validateWeek([training], text)).toBeUndefined()
  expect(toTrainingDay(training).exercises).toEqual([
    { bodyweight: false, exerciseName: 'Bench press', reps: 6, sets: 4, weightKg: 67.5 },
    { bodyweight: true, exerciseName: 'Pull-ups', reps: 8, sets: 3, weightKg: null },
  ])
  expect(validateWeek([{ ...training, exercises: wrong }], text)).toEqual({
    'exercise-b': text.exerciseUsedError,
    'exercise-c': text.exerciseError,
    'reps-a': text.repsError,
    'sets-a': text.setsError,
    'weight-a': text.weightError,
  })
  expect(validateWeek([{ ...training, exercises: wrong, kind: 'OTHER' }], text)).toBeUndefined()
  expect(toTrainingDay({ ...training, kind: 'OTHER' }).exercises).toEqual([])
})
