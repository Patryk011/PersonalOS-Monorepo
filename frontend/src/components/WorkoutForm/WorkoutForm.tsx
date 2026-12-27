import { useState } from 'react'

import { SelectField } from '@molecules/SelectField/SelectField'
import { TextField } from '@molecules/TextField/TextField'

import { Form } from '@components/Form/Form'

import { longestName, longestNote } from './WorkoutForm.consts'
import { workoutFormMessages } from './WorkoutForm.messages'
import type { IWorkoutDraft, IWorkoutFormProps } from './WorkoutForm.types'
import { toActivityTypes, toNewDraft, toWorkoutChange, toWorkoutDraft, validateWorkout } from './WorkoutForm.utils'

import styles from './WorkoutForm.module.scss'

export const WorkoutForm = ({ activity, messages, onSave, secondaryAction, today, workout }: IWorkoutFormProps) => {
  const [draft, setDraft] = useState(() => (workout ? toWorkoutDraft(workout) : toNewDraft(today, activity)))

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
          {workout ? (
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
          ) : (
            <SelectField
              id="workout-type"
              label={text.type}
              onChange={(event) => change({ title: event.target.value })}
              options={toActivityTypes(activity).map((type) => ({ label: type, value: type }))}
              value={draft.title}
            />
          )}
          <div className={styles.pair}>
            {workout && (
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
            )}
            <TextField
              autoComplete="off"
              error={errors.duration ?? errors.durationSeconds}
              id="workout-duration"
              label={text.duration}
              name="duration"
              onChange={(event) => change({ duration: event.target.value })}
              value={draft.duration}
            />
            {workout?.kind !== 'STRENGTH' && (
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
            {!workout && (
              <TextField
                error={errors.startTime}
                id="workout-start"
                label={text.startTime}
                name="startTime"
                onChange={(event) => change({ startTime: event.target.value })}
                type="time"
                value={draft.startTime}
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
