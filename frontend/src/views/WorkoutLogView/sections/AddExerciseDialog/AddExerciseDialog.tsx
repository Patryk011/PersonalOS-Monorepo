import { useState } from 'react'

import { isSameName } from '@hooks/api/workouts/useWorkoutLog/useWorkoutLog.utils'

import { Button } from '@atoms/Button/Button'
import { Checkbox } from '@atoms/Checkbox/Checkbox'
import { Typography } from '@atoms/Typography/Typography'

import { Dialog } from '@molecules/Dialog/Dialog'
import { TextField } from '@molecules/TextField/TextField'

import { Form } from '@organisms/Form/Form'

import { addExerciseText, longestName } from './AddExerciseDialog.consts'
import type { IAddExerciseDialogProps } from './AddExerciseDialog.types'

import styles from './AddExerciseDialog.module.scss'

export const AddExerciseDialog = ({ exercises, isOpen, onAdd, onClose, usedNames }: IAddExerciseDialogProps) => {
  const [name, setName] = useState('')

  const isKnown = exercises.some((exercise) => isSameName(exercise.name, name))

  const handleSubmit = async (data: FormData) => {
    if (!name.trim()) {
      return { name: addExerciseText.nameError }
    }
    if (usedNames.some((usedName) => isSameName(usedName, name))) {
      return { name: addExerciseText.usedError }
    }
    await onAdd({ bodyweight: data.has('bodyweight'), name: name.trim() })
    setName('')
  }

  return (
    <Dialog id="exercise" isOpen={isOpen} onClose={onClose} title={addExerciseText.submit}>
      <Form
        actionsLayout="dialog"
        onSubmit={handleSubmit}
        secondaryAction={
          <Button onClick={onClose} variant="secondary">
            {addExerciseText.cancel}
          </Button>
        }
        submitLabel={addExerciseText.submit}
      >
        {(errors) => (
          <>
            <TextField
              autoComplete="off"
              error={errors.name}
              hint={exercises.length > 0 ? addExerciseText.hint : undefined}
              id="exercise-input"
              label={addExerciseText.name}
              list="exercise-names"
              maxLength={longestName}
              name="name"
              onChange={(event) => setName(event.target.value)}
              value={name}
            />
            <datalist id="exercise-names">
              {exercises.map((exercise) => (
                <option key={exercise.id}>{exercise.name}</option>
              ))}
            </datalist>
            {!isKnown && (
              <div className={styles.check}>
                <Checkbox id="exercise-bodyweight" name="bodyweight" />
                <Typography as="label" htmlFor="exercise-bodyweight" variant="bodyMd">
                  {addExerciseText.bodyweight}
                </Typography>
              </div>
            )}
          </>
        )}
      </Form>
    </Dialog>
  )
}
