import type { TWorkoutSet } from '@hooks/api/workouts/useWorkouts/useWorkouts.types'
import { toLoad, toSetsPlan, toSetsText } from '@hooks/api/workouts/useWorkouts/useWorkouts.utils'

export const toPlanText = (sets: ReadonlyArray<TWorkoutSet>) =>
  sets.some(({ completed }) => !completed) ? `Planned ${toSetsPlan(sets)}` : undefined

export const toSummaryText = (sets: ReadonlyArray<TWorkoutSet>) => {
  const done = sets.filter(({ completed }) => completed)
  if (done.length === sets.length) {
    return `Done, ${toSetsText(done)}`
  }
  if (done.length > 0) {
    return `${toPlanText(sets)}. ${done.length} of ${sets.length} sets done.`
  }
  const [first] = sets
  const last =
    first?.lastReps && toLoad({ bodyweight: first.bodyweight, weightKg: first.lastWeightKg ?? first.weightKg })
  return last ? `${toPlanText(sets)}. Last ${last}.` : `${toPlanText(sets)}.`
}
