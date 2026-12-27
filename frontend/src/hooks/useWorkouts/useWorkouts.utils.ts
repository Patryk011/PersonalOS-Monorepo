import { formatDistance } from '@utils/formatDistance/formatDistance'
import { formatDuration } from '@utils/formatDuration/formatDuration'
import { formatExactDuration } from '@utils/formatExactDuration/formatExactDuration'
import { formatWeight } from '@utils/formatWeight/formatWeight'

import type { TWorkout } from './useWorkouts.types'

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
