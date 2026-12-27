import { expect, test } from 'vitest'

import type { TProgressPoint } from '@hooks/api/exercises/useExerciseProgress/useExerciseProgress.types'
import { findLatestExerciseId } from '@hooks/api/exercises/useTrainedExercises/useTrainedExercises.utils'

import { toScale } from '@views/ExerciseProgressView/sections/DotChart/DotChart.utils'
import {
  toCharts,
  toLeadText,
  toVolumeNote,
} from '@views/ExerciseProgressView/sections/ExerciseHistory/ExerciseHistory.utils'

const toPoint = (date: string, maxWeightKg: null | number, reps: number, totalSets = 4): TProgressPoint => ({
  date,
  maxWeightKg,
  repsAtMaxWeight: reps,
  totalReps: reps * totalSets,
  totalSets,
  totalVolumeKg: (maxWeightKg ?? 0) * reps * totalSets,
  workoutId: date,
})

const first = toPoint('2026-11-18', 60, 6)

test('the lead compares the last workout with the first one shown', () => {
  expect(toLeadText([first, toPoint('2027-01-06', 67.5, 6)])).toBe(
    '67.5 kg for 4 sets of 6, up from 60 kg on 18 November.',
  )
  expect(toLeadText([first, toPoint('2027-01-06', 55, 8, 1)])).toBe(
    '55 kg for 1 set of 8, down from 60 kg on 18 November.',
  )
  expect(toLeadText([first, { ...toPoint('2027-01-06', 60, 6), totalReps: 20 }])).toBe(
    '60 kg for 6 reps in the best set, the same as on 18 November.',
  )
  expect(toLeadText([first])).toBe('60 kg for 4 sets of 6.')
})

test('an exercise without weights is compared by reps', () => {
  expect(toLeadText([toPoint('2026-11-18', null, 6), toPoint('2027-01-06', null, 8)])).toBe(
    '8 reps in the best set, up from 6 on 18 November.',
  )
})

test('a drop of the volume is explained only when the weight went up', () => {
  const heavier = toPoint('2026-12-02', 62.5, 5)

  expect(toVolumeNote([first, heavier])).toBe('Volume fell on 2 December, when the weight went up.')
  expect(toVolumeNote([first, heavier, toPoint('2026-12-09', 62.5, 6), toPoint('2026-12-16', 65, 5)])).toBe(
    'Volume fell on 2 December and 16 December, when the weight went up.',
  )
  expect(toVolumeNote([first, toPoint('2026-12-02', 60, 5)])).toBeUndefined()
})

test('the scale has round lines around all values', () => {
  const { lines, toPercent } = toScale([60, 67.5, 62.5])

  expect(lines).toEqual([55, 60, 65, 70, 75])
  expect(toPercent(65)).toBe(50)
  expect(toScale([1, 2]).lines).toEqual([0, 1, 2, 3])
  expect(toScale([20, 100]).lines).toEqual([0, 50, 100, 150])
  expect(toScale([8]).lines).toEqual([7, 8, 9])
})

test('the exercise of the latest saved set is shown first', () => {
  const skipped = { completed: false, exerciseId: 'squat' }

  expect(
    findLatestExerciseId([
      { id: 'run', sets: [] },
      { id: 'upper', sets: [skipped, { completed: true, exerciseId: 'bench' }] },
    ]),
  ).toBe('bench')
  expect(findLatestExerciseId([{ id: 'legs', sets: [skipped] }])).toBeUndefined()
})

test('the workout planned today is the last point of both charts', () => {
  const planned = { date: '2027-01-13', reps: 6, totalReps: 24, totalSets: 4, totalVolumeKg: 1680, weightKg: 70 }
  const points = Array.from({ length: 8 }, (_, index) => toPoint(`2026-12-0${index + 1}`, 60, 6))
  const { best, hasPlan, volume } = toCharts(points, planned)

  expect(hasPlan).toBe(true)
  expect(best).toHaveLength(8)
  expect(best.at(-1)).toEqual({ date: '2027-01-13', id: 'planned', isPlanned: true, value: 70 })
  expect(volume.at(-1)?.value).toBe(1680)
  expect(toCharts(points, null).hasPlan).toBe(false)
  expect(toCharts(points, { ...planned, weightKg: null }).hasPlan).toBe(false)
})
