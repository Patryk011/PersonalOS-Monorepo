import { useExerciseProgress } from '@hooks/useExerciseProgress/useExerciseProgress'

import { Typography } from '@ui/Typography/Typography'

import { LoadFailure } from '@components/LoadFailure/LoadFailure'
import { Section } from '@components/Section/Section'

import { BarChart } from '../BarChart/BarChart'
import { DotChart } from '../DotChart/DotChart'
import { exerciseHistoryText } from './ExerciseHistory.consts'
import type { IExerciseHistoryProps } from './ExerciseHistory.types'
import { hasWeights, toLeadText, toVolumeNote } from './ExerciseHistory.utils'

import styles from './ExerciseHistory.module.scss'

export const ExerciseHistory = ({ exerciseId }: IExerciseHistoryProps) => {
  const { hasFailed, points, retry } = useExerciseProgress(exerciseId)

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!points) {
    return (
      <div aria-busy="true">
        <Typography as="p" tone="secondary" variant="bodyMd">
          {exerciseHistoryText.loading}
        </Typography>
        <div className={styles.block} />
      </div>
    )
  }

  if (points.length === 0) {
    return (
      <Typography as="p" tone="secondary" variant="bodyMd">
        {exerciseHistoryText.empty}
      </Typography>
    )
  }

  const isWeighted = hasWeights(points)
  const note = isWeighted ? toVolumeNote(points) : undefined

  return (
    <div>
      <Typography as="p" className={styles.lead} hasTabularNumbers variant="headingLg">
        {toLeadText(points)}
      </Typography>
      <div className={styles.charts}>
        <Section id="best-set" title={isWeighted ? exerciseHistoryText.weight : exerciseHistoryText.reps}>
          <DotChart
            points={points.map(({ date, maxWeightKg, repsAtMaxWeight, workoutId }) => ({
              date,
              id: workoutId,
              value: isWeighted ? (maxWeightKg ?? 0) : repsAtMaxWeight,
            }))}
            unit={isWeighted ? 'kg' : undefined}
          />
        </Section>
        <Section id="volume" title={isWeighted ? exerciseHistoryText.volume : exerciseHistoryText.totalReps}>
          <BarChart
            points={points.map(({ date, totalReps, totalVolumeKg, workoutId }) => ({
              date,
              id: workoutId,
              value: isWeighted ? totalVolumeKg : totalReps,
            }))}
          />
          {note && (
            <Typography as="p" className={styles.note} tone="secondary" variant="bodyMd">
              {note}
            </Typography>
          )}
        </Section>
      </div>
    </div>
  )
}
