import type { TWorkoutSet } from '@hooks/useWorkouts/useWorkouts.types'
import { toLoad, toSetsText } from '@hooks/useWorkouts/useWorkouts.utils'

export const toPlanText = (sets: ReadonlyArray<TWorkoutSet>) => {
  const next = sets.find(({ completed }) => !completed)
  return next && `Planned ${[`${sets.length} × ${next.reps}`, toLoad(next)].filter(Boolean).join(', ')}`
}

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
