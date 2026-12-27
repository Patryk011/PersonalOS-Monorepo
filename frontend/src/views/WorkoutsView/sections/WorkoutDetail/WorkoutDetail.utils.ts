import { formatDay } from '@utils/formatDay/formatDay'
import { formatDistance } from '@utils/formatDistance/formatDistance'
import { formatWeight } from '@utils/formatWeight/formatWeight'
import { toHour } from '@utils/toHour/toHour'

import type { TWorkout, TWorkoutSet } from '@hooks/useWorkouts/useWorkouts.types'
import { toPace, toWorkoutLength } from '@hooks/useWorkouts/useWorkouts.utils'

import { workoutDetailText } from './WorkoutDetail.consts'

const listFormat = new Intl.ListFormat('en-GB')

export const toWorkoutTime = (
  { date, durationSeconds, endedAt, startedAt }: Pick<TWorkout, 'date' | 'durationSeconds' | 'endedAt' | 'startedAt'>,
  timeZone?: string,
) => {
  const day = formatDay(new Date(`${date}T00:00`))
  const [start, end] = [startedAt, endedAt ?? startedAt].map((moment) => Date.parse(moment))
  const isMeasured = Math.abs(Number(end) - Number(start) - durationSeconds * 1000) < 60_000
  return isMeasured && durationSeconds > 0
    ? `${day}, ${toHour(Number(start), timeZone)}–${toHour(Number(end), timeZone)}`
    : day
}

const toLoad = ({ bodyweight, weightKg }: TWorkoutSet) => {
  if (bodyweight) {
    return 'bodyweight'
  }
  return weightKg === null ? undefined : formatWeight(weightKg)
}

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
    : sets.map((set) => [toLoad(set), set.reps].filter((part) => part !== undefined).join(' × ')).join(', ')
}

export const toExercises = (sets: ReadonlyArray<TWorkoutSet>) => {
  const completed = sets.filter((set) => set.completed)
  return [...new Set(completed.map(({ exerciseName }) => exerciseName))].map((name) => ({
    name,
    sets: toSetsText(completed.filter(({ exerciseName }) => exerciseName === name)),
  }))
}

const toExcludedText = (sets: ReadonlyArray<TWorkoutSet>) => {
  const names = [...new Set(sets.filter((set) => set.bodyweight && set.completed).map((set) => set.exerciseName))]
  return names.length > 0 ? `${listFormat.format(names)} not included` : undefined
}

export const toFacts = (workout: TWorkout) => {
  const { distanceMeters, sets, totalVolumeKg } = workout
  const pace = toPace(workout)
  return [
    { label: workoutDetailText.duration, value: toWorkoutLength(workout) },
    ...(distanceMeters ? [{ label: workoutDetailText.distance, value: formatDistance(distanceMeters) }] : []),
    ...(pace ? [{ label: workoutDetailText.pace, value: pace }] : []),
    ...(totalVolumeKg > 0
      ? [{ label: workoutDetailText.weight, note: toExcludedText(sets), value: formatWeight(totalVolumeKg) }]
      : []),
  ]
}
