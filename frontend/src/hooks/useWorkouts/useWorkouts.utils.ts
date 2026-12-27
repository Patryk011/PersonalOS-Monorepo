import { formatDistance } from '@utils/formatDistance/formatDistance'
import { formatDuration } from '@utils/formatDuration/formatDuration'
import { formatExactDuration } from '@utils/formatExactDuration/formatExactDuration'
import { formatWeight } from '@utils/formatWeight/formatWeight'

import type { TSchemas } from '@services/api/api.types'

import type { IExerciseSets, TWorkout, TWorkoutSet } from './useWorkouts.types'

export const toWorkoutLength = ({ durationSeconds, kind }: Pick<TWorkout, 'durationSeconds' | 'kind'>) =>
  kind === 'OTHER' ? formatExactDuration(durationSeconds) : formatDuration(durationSeconds)

export const toWorkoutTotal = ({
  distanceMeters,
  totalVolumeKg,
}: Pick<TWorkout, 'distanceMeters' | 'totalVolumeKg'>) => {
  if (distanceMeters) {
    return formatDistance(distanceMeters)
  }
  return totalVolumeKg > 0 ? formatWeight(totalVolumeKg) : undefined
}

export const toPace = ({ distanceMeters, durationSeconds }: Pick<TWorkout, 'distanceMeters' | 'durationSeconds'>) =>
  distanceMeters && durationSeconds
    ? `${formatExactDuration(Math.round((durationSeconds * 1000) / distanceMeters))} per km`
    : undefined

export const toLoad = ({ bodyweight, weightKg }: Pick<TWorkoutSet, 'bodyweight' | 'weightKg'>) => {
  if (bodyweight) {
    return 'bodyweight'
  }
  return weightKg === null ? undefined : formatWeight(weightKg)
}

export const toSetText = ({ bodyweight, reps, weightKg }: Pick<TWorkoutSet, 'bodyweight' | 'reps' | 'weightKg'>) =>
  bodyweight || weightKg === null ? `${reps} ${reps === 1 ? 'rep' : 'reps'}` : `${formatWeight(weightKg)} × ${reps}`

export const toLastText = ({ bodyweight, lastReps, lastWeightKg }: TWorkoutSet) =>
  lastReps === null ? '' : `Last ${toSetText({ bodyweight, reps: lastReps, weightKg: lastWeightKg })}`

export const toSetsText = (sets: ReadonlyArray<TWorkoutSet>) => {
  const [first] = sets
  if (!first) {
    return ''
  }
  const isEven = sets.every((set) => set.reps === first.reps && toLoad(set) === toLoad(first))
  return isEven
    ? [`${sets.length} ${sets.length === 1 ? 'set' : 'sets'} of ${first.reps}`, toLoad(first)]
        .filter(Boolean)
        .join(', ')
    : sets.map(toSetText).join(', ')
}

export const groupSets = (sets: ReadonlyArray<TWorkoutSet>): ReadonlyArray<IExerciseSets> =>
  [...new Set(sets.map(({ exerciseName }) => exerciseName))].map((name) => ({
    name,
    sets: sets
      .filter(({ exerciseName }) => exerciseName === name)
      .toSorted((first, second) => first.setNumber - second.setNumber),
  }))

export const toExercisePlan = ({
  bodyweight = false,
  reps,
  sets,
  weightKg = null,
}: Pick<TSchemas['PlannedExerciseDto'], 'bodyweight' | 'reps' | 'sets' | 'weightKg'>) =>
  [`${sets} × ${reps}`, toLoad({ bodyweight, weightKg })].filter(Boolean).join(', ')

export const toSetsPlan = (sets: ReadonlyArray<TWorkoutSet>) => {
  const next = sets.find(({ completed }) => !completed) ?? sets.at(0)
  return next ? toExercisePlan({ ...next, sets: sets.length }) : ''
}
