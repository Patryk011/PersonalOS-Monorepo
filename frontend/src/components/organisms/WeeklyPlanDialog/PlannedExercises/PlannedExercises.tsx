import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { TextField } from '@molecules/TextField/TextField'

import type { IExerciseDraft } from '../WeeklyPlanDialog.types'
import { toNewExercise } from '../WeeklyPlanDialog.utils'
import { exerciseNamesId } from '../WeeklyPlanForm/WeeklyPlanForm.consts'
import { longestExerciseName, mostExercises } from './PlannedExercises.consts'
import type { IPlannedExercisesProps } from './PlannedExercises.types'
import { toggleVariants } from './PlannedExercises.variants'

import styles from './PlannedExercises.module.scss'

export const PlannedExercises = ({
  errors,
  exercises,
  id,
  isOpen,
  onChange,
  onToggle,
  text,
}: IPlannedExercisesProps) => {
  const count = `${exercises.length} ${exercises.length === 1 ? text.exerciseOne : text.exerciseMany}`

  const change = (changedId: string, values: Partial<IExerciseDraft>) =>
    onChange(exercises.map((exercise) => (exercise.id === changedId ? { ...exercise, ...values } : exercise)))

  const add = () => onChange([...exercises, toNewExercise()])

  const handleToggle = () => {
    if (!isOpen && exercises.length === 0) {
      add()
    }
    onToggle()
  }

  return (
    <div className={styles.plannedExercises}>
      <Button
        aria-controls={id}
        aria-expanded={isOpen}
        className={toggleVariants({ isOpen })}
        icon="chevron-down"
        onClick={handleToggle}
        variant="ghost"
      >
        {exercises.length > 0 ? count : text.exercisesEmpty}
      </Button>
      {isOpen && (
        <div className={styles.exercises} id={id}>
          <Typography as="p" tone="secondary" variant="bodySm">
            {text.weightHint}
          </Typography>
          {exercises.map((exercise, index) => (
            <fieldset
              aria-label={exercise.name.trim() || `${text.exercise} ${index + 1}`}
              className={styles.exercise}
              key={exercise.id}
            >
              <div className={styles.name}>
                <TextField
                  autoComplete="off"
                  error={errors[`exercise-${exercise.id}`]}
                  id={`exercise-${exercise.id}`}
                  label={text.exercise}
                  list={exerciseNamesId}
                  maxLength={longestExerciseName}
                  name={`exercise-${exercise.id}`}
                  onChange={(event) => change(exercise.id, { name: event.target.value })}
                  value={exercise.name}
                />
                <Button
                  className={styles.remove}
                  icon="trash-2"
                  isIconOnly
                  onClick={() => onChange(exercises.filter((other) => other.id !== exercise.id))}
                  variant="ghost"
                >
                  {`${text.exerciseRemove} ${exercise.name}`.trim()}
                </Button>
              </div>
              <TextField
                autoComplete="off"
                error={errors[`sets-${exercise.id}`]}
                id={`sets-${exercise.id}`}
                inputMode="numeric"
                label={text.sets}
                name={`sets-${exercise.id}`}
                onChange={(event) => change(exercise.id, { sets: event.target.value })}
                value={exercise.sets}
              />
              <TextField
                autoComplete="off"
                error={errors[`reps-${exercise.id}`]}
                id={`reps-${exercise.id}`}
                inputMode="numeric"
                label={text.reps}
                name={`reps-${exercise.id}`}
                onChange={(event) => change(exercise.id, { reps: event.target.value })}
                value={exercise.reps}
              />
              <TextField
                autoComplete="off"
                error={errors[`weight-${exercise.id}`]}
                id={`weight-${exercise.id}`}
                inputMode="decimal"
                label={text.weight}
                name={`weight-${exercise.id}`}
                onChange={(event) => change(exercise.id, { weight: event.target.value })}
                value={exercise.weight}
              />
            </fieldset>
          ))}
          {exercises.length < mostExercises && (
            <Button className={styles.add} icon="plus" onClick={add} variant="ghost">
              {text.exerciseAdd}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
