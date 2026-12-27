import { formatWeight } from '@utils/formatWeight/formatWeight'

import type { TPlannedPoint, TProgressPoint } from '@hooks/api/exercises/useExerciseProgress/useExerciseProgress.types'

import { mostPoints } from './ExerciseHistory.consts'

const toDayAndMonth = (date: string) =>
  new Date(`${date}T00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })

const toReps = (reps: number) => `${reps} ${reps === 1 ? 'rep' : 'reps'}`

export const hasWeights = (points: ReadonlyArray<TProgressPoint>) =>
  points.every(({ maxWeightKg }) => maxWeightKg !== null)

const toBestText = ({ maxWeightKg, repsAtMaxWeight, totalReps, totalSets, totalVolumeKg }: TProgressPoint) => {
  if (maxWeightKg === null) {
    return `${toReps(repsAtMaxWeight)} in the best set`
  }
  const isEven = totalReps === totalSets * repsAtMaxWeight && Math.abs(totalVolumeKg - maxWeightKg * totalReps) < 0.01
  return isEven
    ? `${formatWeight(maxWeightKg)} for ${totalSets} ${totalSets === 1 ? 'set' : 'sets'} of ${repsAtMaxWeight}`
    : `${formatWeight(maxWeightKg)} for ${toReps(repsAtMaxWeight)} in the best set`
}

export const toLeadText = (points: ReadonlyArray<TProgressPoint>) => {
  const [first, last] = [points.at(0), points.at(-1)]
  if (!first || !last) {
    return ''
  }
  const isWeighted = hasWeights(points)
  const best = toBestText(isWeighted ? last : { ...last, maxWeightKg: null })
  if (first === last) {
    return `${best}.`
  }
  const [before, now] = [first, last].map(({ maxWeightKg, repsAtMaxWeight }) =>
    isWeighted ? (maxWeightKg ?? 0) : repsAtMaxWeight,
  )
  const day = toDayAndMonth(first.date)
  if (before === undefined || now === undefined || before === now) {
    return `${best}, the same as on ${day}.`
  }
  return `${best}, ${now > before ? 'up' : 'down'} from ${isWeighted ? formatWeight(before) : before} on ${day}.`
}

export const toVolumeNote = (points: ReadonlyArray<TProgressPoint>) => {
  const days = points
    .filter(({ maxWeightKg, totalVolumeKg }, index) => {
      const before = points[index - 1]
      return before && totalVolumeKg < before.totalVolumeKg && (maxWeightKg ?? 0) > (before.maxWeightKg ?? 0)
    })
    .map(({ date }) => toDayAndMonth(date))
  return days.length > 0
    ? `Volume fell on ${new Intl.ListFormat('en-GB').format(days)}, when the weight went up.`
    : undefined
}

export const toCharts = (points: ReadonlyArray<TProgressPoint>, plannedToday: null | TPlannedPoint) => {
  const isWeighted = hasWeights(points)
  const plan = isWeighted === (plannedToday?.weightKg !== null) ? plannedToday : null
  const planned = plan && {
    date: plan.date,
    id: 'planned',
    isPlanned: true,
    maxWeightKg: plan.weightKg,
    repsAtMaxWeight: plan.reps,
    totalReps: plan.totalReps,
    totalVolumeKg: plan.totalVolumeKg,
  }
  const shown = [
    ...points.map((point) => ({ ...point, id: point.workoutId, isPlanned: false })),
    ...(planned ? [planned] : []),
  ].slice(-mostPoints)
  return {
    best: shown.map(({ date, id, isPlanned, maxWeightKg, repsAtMaxWeight }) => ({
      date,
      id,
      isPlanned,
      value: isWeighted ? (maxWeightKg ?? 0) : repsAtMaxWeight,
    })),
    hasPlan: planned !== null,
    volume: shown.map(({ date, id, isPlanned, totalReps, totalVolumeKg }) => ({
      date,
      id,
      isPlanned,
      value: isWeighted ? totalVolumeKg : totalReps,
    })),
  }
}
