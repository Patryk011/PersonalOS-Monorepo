import { useState } from 'react'

import { useTrainedExercises } from '@hooks/api/exercises/useTrainedExercises/useTrainedExercises'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { FirstStep } from '@molecules/FirstStep/FirstStep'
import { LoadFailure } from '@molecules/LoadFailure/LoadFailure'
import { SelectField } from '@molecules/SelectField/SelectField'

import { ExerciseHistory } from '../ExerciseHistory/ExerciseHistory'
import { trainedExercisesText } from './TrainedExercises.consts'
import type { ITrainedExercisesProps } from './TrainedExercises.types'

import styles from './TrainedExercises.module.scss'

export const TrainedExercises = ({ today }: ITrainedExercisesProps) => {
  const { hasFailed, retry, trained } = useTrainedExercises(today)
  const [chosenId, setChosenId] = useState<string>()

  const exerciseId = chosenId ?? trained?.latestId

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!trained) {
    return (
      <Typography aria-busy="true" as="p" tone="secondary" variant="bodyMd">
        {trainedExercisesText.loading}
      </Typography>
    )
  }

  if (!exerciseId) {
    return (
      <FirstStep description={trainedExercisesText.description} title={trainedExercisesText.title}>
        <Button href="/fitness/workouts/log" icon="plus">
          {trainedExercisesText.action}
        </Button>
      </FirstStep>
    )
  }

  return (
    <div className={styles.trainedExercises}>
      <div className={styles.exercise}>
        <SelectField
          id="progress-exercise"
          label={trainedExercisesText.exercise}
          onChange={(event) => setChosenId(event.target.value)}
          options={trained.exercises.map(({ id, name }) => ({ label: name, value: id }))}
          value={exerciseId}
        />
      </div>
      <ExerciseHistory exerciseId={exerciseId} key={exerciseId} />
    </div>
  )
}
