import { useState } from 'react'

import { toHour } from '@utils/toHour/toHour'

import type { TSetInput } from '@hooks/api/workouts/useWorkoutLog/useWorkoutLog.types'
import type { TWorkoutSet } from '@hooks/api/workouts/useWorkouts/useWorkouts.types'
import { groupSets } from '@hooks/api/workouts/useWorkouts/useWorkouts.utils'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { DeleteDialog } from '@organisms/DeleteDialog/DeleteDialog'

import { AddExerciseDialog } from '../AddExerciseDialog/AddExerciseDialog'
import { ExerciseSets } from '../ExerciseSets/ExerciseSets'
import { ExerciseSummary } from '../ExerciseSummary/ExerciseSummary'
import { activeWorkoutText, discardText } from './ActiveWorkout.consts'
import type { IActiveWorkoutProps } from './ActiveWorkout.types'
import { findOpenName } from './ActiveWorkout.utils'

import styles from './ActiveWorkout.module.scss'

export const ActiveWorkout = ({
  exercises,
  loadPercent,
  onAddExercise,
  onAddSet,
  onChangeSet,
  onDiscard,
  onFinish,
  onRemoveSet,
  onToggleSet,
  timeZone,
  workout,
}: IActiveWorkoutProps) => {
  const [chosenName, setChosenName] = useState<string>()
  const [openDialog, setOpenDialog] = useState<'discard' | 'exercise'>()

  const groups = groupSets(workout.sets)
  const openName = findOpenName(groups, chosenName)
  const hasSavedSet = workout.sets.some(({ completed }) => completed)

  const closeDialog = () => setOpenDialog(undefined)

  const handleSaveSet = async (set: TWorkoutSet, change: Partial<TSetInput>) => {
    await onChangeSet({ change, set })
    const isExerciseOver = workout.sets.every(
      ({ completed, exerciseName, id }) => completed || id === set.id || exerciseName !== set.exerciseName,
    )
    if (isExerciseOver) {
      setChosenName(undefined)
    }
  }

  return (
    <>
      <div>
        <div className={styles.header}>
          <Typography as="p" hasTabularNumbers tone="secondary" variant="bodyMd">
            {`${workout.title}, started ${toHour(Date.parse(workout.startedAt), timeZone)}`}
          </Typography>
          <Button onClick={hasSavedSet ? onFinish : () => setOpenDialog('discard')} variant="secondary">
            {activeWorkoutText.finish}
          </Button>
        </div>
        {loadPercent < 100 && (
          <Typography as="p" variant="bodyMd">
            {`Deload week: use about ${loadPercent}% of the usual weight.`}
          </Typography>
        )}
      </div>
      {groups.length === 0 && (
        <Typography as="p" tone="secondary" variant="bodyMd">
          {activeWorkoutText.empty}
        </Typography>
      )}
      {groups.map(({ name, sets }) =>
        name === openName ? (
          <ExerciseSets
            key={name}
            name={name}
            onAddSet={onAddSet}
            onRemoveSet={onRemoveSet}
            onSaveSet={handleSaveSet}
            onToggleSet={onToggleSet}
            sets={sets}
          />
        ) : (
          <ExerciseSummary key={name} name={name} onOpen={() => setChosenName(name)} sets={sets} />
        ),
      )}
      <Button icon="plus" onClick={() => setOpenDialog('exercise')} variant="secondary">
        {activeWorkoutText.addExercise}
      </Button>
      <AddExerciseDialog
        exercises={exercises}
        isOpen={openDialog === 'exercise'}
        onAdd={async (exercise) => {
          await onAddExercise(exercise)
          setChosenName(exercise.name)
          closeDialog()
        }}
        onClose={closeDialog}
        usedNames={groups.map(({ name }) => name)}
      />
      <DeleteDialog
        description={activeWorkoutText.discardDescription}
        id="discard-workout"
        isOpen={openDialog === 'discard'}
        messages={discardText}
        onClose={closeDialog}
        onDelete={onDiscard}
        title={activeWorkoutText.discardTitle}
      />
    </>
  )
}
