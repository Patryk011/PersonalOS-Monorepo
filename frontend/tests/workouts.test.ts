import { expect, test } from 'vitest'

import { formatDistance } from '@utils/formatDistance/formatDistance'
import { formatExactDuration } from '@utils/formatExactDuration/formatExactDuration'
import { readDistance } from '@utils/readDistance/readDistance'
import { readDuration } from '@utils/readDuration/readDuration'

import type { TWorkoutSet } from '@hooks/api/workouts/useWorkouts/useWorkouts.types'
import { toPace, toSetsText, toWorkoutLength, toWorkoutTotal } from '@hooks/api/workouts/useWorkouts/useWorkouts.utils'

import { workoutFormMessages } from '@organisms/WorkoutForm/WorkoutForm.messages'
import { toWorkoutChange, validateWorkout } from '@organisms/WorkoutForm/WorkoutForm.utils'

import { toExercises, toWorkoutTime } from '@views/WorkoutsView/sections/WorkoutDetail/WorkoutDetail.utils'
import { toWeeksText } from '@views/WorkoutsView/sections/WorkoutJournal/WorkoutJournal.utils'

const set = (values: Partial<TWorkoutSet> = {}): TWorkoutSet => ({
  bodyweight: false,
  clientId: null,
  completed: true,
  exerciseId: null,
  exerciseName: 'Bench press',
  id: 'set',
  lastReps: null,
  lastWeightKg: null,
  reps: 6,
  setNumber: 1,
  weightKg: 67.5,
  ...values,
})

const draft = { date: '2027-01-13', distance: '', duration: '1 h', note: ' ', startTime: '', title: ' Run ' }

const validate = (values: Partial<typeof draft>) =>
  validateWorkout({ ...draft, ...values }, '2027-01-13', workoutFormMessages)

test.each([
  ['1 h 10 min', 4200],
  ['28 min 40 s', 1720],
  ['2h5m', 7500],
  ['45', 2700],
  ['', 0],
  ['1:10', Number.NaN],
  ['soon', Number.NaN],
])('the duration %j is read as %d seconds', (text, seconds) => {
  expect(readDuration(text)).toBe(seconds)
})

test.each([
  ['24 km', 24_000],
  ['5,25', 5250],
  ['5.004 KM', 5004],
  ['', Number.NaN],
  ['far', Number.NaN],
])('the distance %j is read as %d meters', (text, meters) => {
  expect(readDistance(text)).toBe(meters)
})

test('a written duration and distance read back as the same values', () => {
  for (const seconds of [40, 60, 1720, 3600, 86_399]) {
    expect(readDuration(formatExactDuration(seconds))).toBe(seconds)
  }
  for (const meters of [5, 5004, 24_000, 1_000_000]) {
    expect(readDistance(formatDistance(meters))).toBe(meters)
  }
})

test('a run shows its seconds, distance and pace, a gym workout its minutes and weight', () => {
  const run = { distanceMeters: 5000, durationSeconds: 1720, kind: 'OTHER', totalVolumeKg: 0 } as const
  const gym = { distanceMeters: null, durationSeconds: 3245, kind: 'STRENGTH', totalVolumeKg: 10_440 } as const

  expect([toWorkoutLength(run), toWorkoutTotal(run), toPace(run)]).toEqual(['28 min 40 s', '5 km', '5 min 44 s per km'])
  expect([toWorkoutLength(gym), toWorkoutTotal(gym), toPace(gym)]).toEqual(['54 min', '10,440 kg', undefined])
  expect(toWorkoutTotal({ distanceMeters: null, totalVolumeKg: 0 })).toBeUndefined()
})

test('equal sets are summed up and different ones are listed', () => {
  expect(toSetsText([set(), set(), set()])).toBe('3 sets of 6, 67.5 kg')
  expect(toSetsText([set({ bodyweight: true, reps: 8, weightKg: null })])).toBe('1 set of 8, bodyweight')
  expect(toSetsText([set(), set({ reps: 5, weightKg: 70 })])).toBe('67.5 kg × 6, 70 kg × 5')
})

test('only completed sets are shown, in the order of the exercises', () => {
  const sets = [
    set(),
    set({ exerciseName: 'Barbell row' }),
    set({ completed: false }),
    set({ completed: false, exerciseName: 'Dips' }),
  ]

  expect(toExercises(sets)).toEqual([
    { name: 'Bench press', sets: '1 set of 6, 67.5 kg' },
    { name: 'Barbell row', sets: '1 set of 6, 67.5 kg' },
  ])
})

test('hours are shown only for a workout that was timed in the app', () => {
  const workout = {
    date: '2027-01-06',
    durationSeconds: 3660,
    endedAt: '2027-01-06T17:31:00Z',
    startedAt: '2027-01-06T16:30:00Z',
  }

  expect(toWorkoutTime(workout, 'Europe/Warsaw')).toBe('Wednesday, 6 January, 17:30–18:31')
  expect(toWorkoutTime({ ...workout, startedAt: workout.endedAt }, 'Europe/Warsaw')).toBe('Wednesday, 6 January')
})

test('workouts are counted by the week of the user', () => {
  const workouts = ['2027-01-11', '2027-01-10', '2027-01-04', '2027-01-03'].map((date) => ({ date }))
  const today = new Date('2027-01-13T00:00')

  expect(toWeeksText(workouts, { today, weekStartsOn: 'MONDAY' })).toBe('2 workouts last week, 1 so far this week.')
  expect(toWeeksText(workouts, { today, weekStartsOn: 'SUNDAY' })).toBe('2 workouts last week, 2 so far this week.')
})

test('a workout needs a name, a day that is not in the future and a readable time and distance', () => {
  expect(validate({})).toBeUndefined()
  expect(validate({ title: ' ' })).toEqual({ title: workoutFormMessages.nameError })
  expect(validate({ date: '2027-01-14' })).toEqual({ date: workoutFormMessages.futureError })
  expect(validate({ date: '' })).toEqual({ date: workoutFormMessages.dateError })
  expect(validate({ duration: '25 h' })).toEqual({ duration: workoutFormMessages.durationError })
  expect(validate({ duration: '' })).toEqual({ duration: workoutFormMessages.durationError })
  expect(validate({ distance: 'far' })).toEqual({ distance: workoutFormMessages.distanceError })
})

test('an emptied distance is cleared', () => {
  expect(toWorkoutChange(draft)).toEqual({
    clearDistance: true,
    date: '2027-01-13',
    durationSeconds: 3600,
    note: '',
    title: 'Run',
  })
  expect(toWorkoutChange({ ...draft, distance: '5 km', startTime: '08:15' })).toMatchObject({
    distanceMeters: 5000,
    startTime: '08:15',
  })
})
