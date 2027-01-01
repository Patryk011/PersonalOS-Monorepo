import { expect, test } from 'vitest'

import type { TTrainingDay } from '@hooks/api/workouts/useWorkoutLog/useWorkoutLog.types'
import { toPlannedSets } from '@hooks/api/workouts/useWorkoutLog/useWorkoutLog.utils'
import type { TWorkout, TWorkoutSet } from '@hooks/api/workouts/useWorkouts/useWorkouts.types'
import { groupSets } from '@hooks/api/workouts/useWorkouts/useWorkouts.utils'

import { toExerciseRows, toNextText } from '@views/FitnessDashboardView/sections/NextWorkout/NextWorkout.utils'
import { toDayDetail } from '@views/FitnessDashboardView/sections/WeekSchedule/WeekSchedule.utils'
import { findOpenName } from '@views/WorkoutLogView/sections/ActiveWorkout/ActiveWorkout.utils'
import { toPlanText, toSummaryText } from '@views/WorkoutLogView/sections/ExerciseSummary/ExerciseSummary.utils'
import { findRepeat, toLogOptions } from '@views/WorkoutLogView/sections/LogStart/LogStart.utils'
import { setCardText } from '@views/WorkoutLogView/sections/SetCard/SetCard.consts'
import { readSet } from '@views/WorkoutLogView/sections/SetCard/SetCard.utils'

const wednesday = new Date('2027-01-13T00:00')

const planDay = (dayOfWeek: number, workoutTitle: null | string, kind: TTrainingDay['kind'] = 'STRENGTH') => ({
  dayOfWeek,
  kind,
  plannedTime: null,
  recoveryDay: !workoutTitle,
  workoutTitle,
})

const workout = (title: string, date: string, values: Partial<TWorkout> = {}): TWorkout => ({
  date,
  distanceMeters: null,
  durationSeconds: 3600,
  endedAt: null,
  exerciseCount: 4,
  id: `${title} ${date}`,
  kind: 'STRENGTH',
  note: null,
  planItemId: null,
  sets: [],
  startedAt: `${date}T16:30:00Z`,
  status: 'COMPLETED',
  title,
  totalVolumeKg: 0,
  ...values,
})

const set = (exerciseName: string, setNumber: number, values: Partial<TWorkoutSet> = {}): TWorkoutSet => ({
  bodyweight: false,
  clientId: null,
  completed: false,
  exerciseId: null,
  exerciseName,
  id: `${exerciseName} ${setNumber}`,
  lastReps: 6,
  lastWeightKg: 67.5,
  reps: 6,
  setNumber,
  weightKg: 70,
  ...values,
})

const toForm = (values: Record<string, string>) => {
  const data = new FormData()
  for (const [name, value] of Object.entries(values)) {
    data.set(name, value)
  }
  return data
}

const plan = [planDay(1, 'Lower body'), planDay(3, 'Upper body'), planDay(4, null), planDay(7, '5 km run', 'OTHER')]

const workouts = [
  workout('Lower body', '2027-01-11'),
  workout('Arms', '2027-01-09', { exerciseCount: 1 }),
  workout('Cycling', '2027-01-08', { exerciseCount: 0, kind: 'OTHER' }),
  workout('upper body', '2027-01-06'),
]

const schedule = Array.from({ length: 14 }, (_, index) => {
  const { workoutTitle = null } = plan.find(({ dayOfWeek }) => dayOfWeek === (index % 7) + 1) ?? {}
  return {
    date: `2027-01-${index + 11}`,
    plannedExercises: [],
    summary: {
      completedWorkoutId: null,
      deloadWeek: false,
      plannedTime: null,
      recoveryDay: !workoutTitle,
      status: index === 0 ? ('DONE' as const) : ('PLANNED' as const),
      workoutTitle,
    },
  }
})

test('the nearest planned workouts come first, then other gym workouts done before', () => {
  expect(toLogOptions({ plan, schedule, workouts }, wednesday)).toEqual([
    { detail: 'Planned today, 4 exercises', kind: 'STRENGTH', title: 'Upper body' },
    { detail: 'Planned Sunday', kind: 'OTHER', title: '5 km run' },
    { detail: 'Planned Monday, 4 exercises', kind: 'STRENGTH', title: 'Lower body' },
    { detail: 'Last done 9 January, 1 exercise', kind: 'STRENGTH', title: 'Arms' },
  ])
})

test('a workout already done today is no longer planned for today', () => {
  const done = schedule.map((day) =>
    day.date === '2027-01-13' ? { ...day, summary: { ...day.summary, status: 'DONE' as const } } : day,
  )
  const [first] = toLogOptions({ plan, schedule: done, workouts }, wednesday)

  expect(first?.title).toBe('5 km run')
})

test('the first gym workout of the list that has exercises can be repeated', () => {
  const options = toLogOptions({ plan, schedule, workouts }, wednesday)

  expect(findRepeat(options, workouts)).toEqual({ day: 'Wednesday, 6 January', title: 'upper body' })
  expect(findRepeat(options, [])).toBeUndefined()
  expect(toLogOptions({ plan: [], schedule: [], workouts: [] }, wednesday)).toEqual([])
})

test('the first exercise with a set left is open until another one is chosen', () => {
  const groups = groupSets([
    set('Bench press', 2, { completed: true }),
    set('Bench press', 1, { completed: true }),
    set('Barbell row', 1),
    set('Pull-ups', 1),
  ])

  expect(groups[0]?.sets.map(({ setNumber }) => setNumber)).toEqual([1, 2])
  expect(findOpenName(groups)).toBe('Barbell row')
  expect(findOpenName(groups, 'Pull-ups')).toBe('Pull-ups')
  expect(findOpenName(groups, 'Removed')).toBe('Barbell row')
  expect(findOpenName(groups.slice(0, 1))).toBe('Bench press')
  expect(findOpenName([])).toBeUndefined()
})

test('an exercise says what is planned, what was lifted last time and what is done', () => {
  const planned = [set('Bench press', 1), set('Bench press', 2)]
  const [first, second] = planned.map((item) => ({ ...item, completed: true }))
  const bodyweight = set('Pull-ups', 1, { bodyweight: true, lastReps: 8, lastWeightKg: null, reps: 8, weightKg: null })

  expect(toSummaryText(planned)).toBe('Planned 2 × 6, 70 kg. Last 67.5 kg.')
  expect(toSummaryText([bodyweight])).toBe('Planned 1 × 8, bodyweight. Last bodyweight.')
  expect(toSummaryText([set('New', 1, { lastReps: null, lastWeightKg: null })])).toBe('Planned 1 × 6, 70 kg.')
  expect(toSummaryText([first, planned[1]].filter((item) => item !== undefined))).toBe(
    'Planned 2 × 6, 70 kg. 1 of 2 sets done.',
  )
  expect(toSummaryText([first, second].filter((item) => item !== undefined))).toBe('Done, 2 sets of 6, 70 kg')
  expect(toPlanText([])).toBeUndefined()
})

test('a set is read with a decimal comma and refused when it is not a number', () => {
  expect(readSet(toForm({ reps: '6', weightKg: '67,5' }), false)).toEqual({ values: { reps: 6, weightKg: 67.5 } })
  expect(readSet(toForm({ reps: '8' }), true)).toEqual({ values: { reps: 8, weightKg: null } })
  expect(readSet(toForm({ reps: '6.5', weightKg: 'heavy' }), false).errors).toEqual({
    reps: setCardText.repsError,
    weightKg: setCardText.weightError,
  })
  expect(readSet(toForm({ reps: '1001', weightKg: '1001' }), false).errors).toEqual({
    reps: setCardText.repsError,
    weightKg: setCardText.weightError,
  })
})

test('planned exercises come before the sets of the last workout and become the sets of a new one', () => {
  const exercises = [
    { bodyweight: false, exerciseId: 'bench', exerciseName: 'Bench press', reps: 6, sets: 2, weightKg: 70 },
    { bodyweight: true, exerciseName: 'Pull-ups', reps: 8, sets: 1, weightKg: null },
  ]
  const last = workout('Upper body', '2027-01-06', { sets: [set('Barbell row', 1)] })
  const next = {
    day: wednesday,
    daysAhead: 0,
    exercises,
    kind: 'STRENGTH',
    last,
    plannedTime: null,
    title: 'A',
  } as const

  expect(toExerciseRows({ next })).toEqual([
    { name: 'Bench press', plan: '2 × 6, 70 kg' },
    { name: 'Pull-ups', plan: '1 × 8, bodyweight' },
  ])
  expect(toExerciseRows({ next: { ...next, exercises: [] } })).toEqual([{ name: 'Barbell row', plan: '1 × 6, 70 kg' }])
  expect(toExerciseRows({ active: last, next })).toEqual([{ name: 'Barbell row', plan: '1 × 6, 70 kg' }])
  expect(toExerciseRows({})).toEqual([])
  expect(toPlannedSets(exercises).map(({ exerciseName, setNumber }) => `${exerciseName} ${setNumber}`)).toEqual([
    'Bench press 1',
    'Bench press 2',
    'Pull-ups 1',
  ])
})

test('the next workout says when it is planned', () => {
  expect(toNextText({ day: wednesday, daysAhead: 0, plannedTime: '17:30' })).toBe('Next, today at 17:30')
  expect(toNextText({ day: wednesday, daysAhead: 1, plannedTime: null })).toBe('Next, tomorrow')
  expect(toNextText({ day: wednesday, daysAhead: 3, plannedTime: null })).toBe('Next, on Wednesday, 13 January')
})

const toDay = (date: string, status: 'DONE' | 'PLANNED' | 'RUNNING') => ({
  date,
  plannedExercises: [],
  summary: {
    completedWorkoutId: status === 'DONE' ? 'Lower body 2027-01-11' : null,
    deloadWeek: false,
    plannedTime: '17:30',
    recoveryDay: false,
    status,
    workoutTitle: 'Lower body',
  },
})

test('a day of the week shows the actual length, the planned time or that it was not done', () => {
  const context = { today: '2027-01-13', workouts }

  expect(toDayDetail(toDay('2027-01-11', 'DONE'), context)).toBe('Actual 1 h')
  expect(toDayDetail(toDay('2027-01-12', 'PLANNED'), context)).toBe('Not done')
  expect(toDayDetail(toDay('2027-01-13', 'RUNNING'), context)).toBe('In progress')
  expect(toDayDetail(toDay('2027-01-14', 'PLANNED'), context)).toBe('Planned 17:30')
})
