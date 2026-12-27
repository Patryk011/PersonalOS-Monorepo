import { useState } from 'react'

import { TextField } from '@ui/TextField/TextField'

import { Form } from '../Form/Form'
import { longestName, longestNote } from './WorkoutForm.consts'
import { workoutFormMessages } from './WorkoutForm.messages'
import type { IWorkoutDraft, IWorkoutFormProps } from './WorkoutForm.types'
import { toWorkoutChange, toWorkoutDraft, validateWorkout } from './WorkoutForm.utils'

import styles from './WorkoutForm.module.scss'

export const WorkoutForm = ({ messages, onSave, secondaryAction, today, workout }: IWorkoutFormProps) => {
  const [draft, setDraft] = useState(() => toWorkoutDraft(workout))

  const text = { ...workoutFormMessages, ...messages }

  const change = (values: Partial<IWorkoutDraft>) => setDraft({ ...draft, ...values })

  const handleSubmit = async () => {
    const errors = validateWorkout(draft, today, text)
    if (errors) {
      return errors
    }
    await onSave(toWorkoutChange(draft))
  }

  return (
    <Form actionsLayout="dialog" onSubmit={handleSubmit} secondaryAction={secondaryAction} submitLabel={text.save}>
      {(errors) => (
        <>
          <TextField
            autoComplete="off"
            error={errors.title}
            id="workout-title"
            label={text.name}
            maxLength={longestName}
            name="title"
            onChange={(event) => change({ title: event.target.value })}
            value={draft.title}
          />
          <div className={styles.pair}>
            <TextField
              error={errors.date}
              id="workout-date"
              label={text.date}
              max={today}
              name="date"
              onChange={(event) => change({ date: event.target.value })}
              type="date"
              value={draft.date}
            />
            <TextField
              autoComplete="off"
              error={errors.duration ?? errors.durationSeconds}
              id="workout-duration"
              label={text.duration}
              name="duration"
              onChange={(event) => change({ duration: event.target.value })}
              value={draft.duration}
            />
            {workout.kind === 'OTHER' && (
              <TextField
                autoComplete="off"
                error={errors.distance ?? errors.distanceMeters}
                id="workout-distance"
                label={text.distance}
                name="distance"
                onChange={(event) => change({ distance: event.target.value })}
                value={draft.distance}
              />
            )}
          </div>
          <TextField
            autoComplete="off"
            error={errors.note}
            id="workout-note"
            label={text.note}
            maxLength={longestNote}
            name="note"
            onChange={(event) => change({ note: event.target.value })}
            value={draft.note}
          />
        </>
      )}
    </Form>
  )
}
