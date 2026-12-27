import { useExerciseProgress } from '@hooks/api/exercises/useExerciseProgress/useExerciseProgress'

import { Typography } from '@atoms/Typography/Typography'

import { LoadFailure } from '@molecules/LoadFailure/LoadFailure'
import { PlanLegend } from '@molecules/PlanLegend/PlanLegend'
import { Section } from '@molecules/Section/Section'

import { BarChart } from '../BarChart/BarChart'
import { DotChart } from '../DotChart/DotChart'
import { exerciseHistoryText } from './ExerciseHistory.consts'
import type { IExerciseHistoryProps } from './ExerciseHistory.types'
import { hasWeights, toCharts, toLeadText, toVolumeNote } from './ExerciseHistory.utils'

import styles from './ExerciseHistory.module.scss'

export const ExerciseHistory = ({ exerciseId }: IExerciseHistoryProps) => {
  const { hasFailed, progress, retry } = useExerciseProgress(exerciseId)

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!progress) {
    return (
      <div aria-busy="true">
        <Typography as="p" tone="secondary" variant="bodyMd">
          {exerciseHistoryText.loading}
        </Typography>
        <div className={styles.block} />
      </div>
    )
  }

  const { plannedToday, points } = progress

  if (points.length === 0) {
    return (
      <Typography as="p" tone="secondary" variant="bodyMd">
        {exerciseHistoryText.empty}
      </Typography>
    )
  }

  const isWeighted = hasWeights(points)
  const charts = toCharts(points, plannedToday)
  const note = isWeighted ? toVolumeNote(points) : undefined

  return (
    <div>
      <Typography as="p" className={styles.lead} hasTabularNumbers variant="headingLg">
        {toLeadText(points)}
      </Typography>
      <div className={styles.charts}>
        <Section
          aside={charts.hasPlan && <PlanLegend messages={{ planned: exerciseHistoryText.planned }} />}
          id="best-set"
          title={isWeighted ? exerciseHistoryText.weight : exerciseHistoryText.reps}
        >
          <DotChart points={charts.best} unit={isWeighted ? 'kg' : undefined} />
        </Section>
        <Section id="volume" title={isWeighted ? exerciseHistoryText.volume : exerciseHistoryText.totalReps}>
          <BarChart points={charts.volume} />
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
