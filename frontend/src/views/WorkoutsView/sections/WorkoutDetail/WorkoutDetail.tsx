import { Button } from '@ui/Button/Button'
import { Typography } from '@ui/Typography/Typography'

import { workoutDetailText } from './WorkoutDetail.consts'
import type { IWorkoutDetailProps } from './WorkoutDetail.types'
import { toExercises, toFacts, toWorkoutTime } from './WorkoutDetail.utils'

import styles from './WorkoutDetail.module.scss'

export const WorkoutDetail = ({ onEdit, timeZone, workout }: IWorkoutDetailProps) => {
  const exercises = toExercises(workout.sets)

  return (
    <article aria-labelledby="workout-name" className={styles.workoutDetail}>
      <header className={styles.header}>
        <div>
          <Typography as="h2" id="workout-name" variant="headingLg">
            {workout.title}
          </Typography>
          <Typography as="p" hasTabularNumbers tone="secondary" variant="bodyMd">
            {toWorkoutTime(workout, timeZone)}
          </Typography>
        </div>
        <Button icon="pencil" onClick={onEdit} variant="secondary">
          {workoutDetailText.edit}
        </Button>
      </header>
      <dl>
        {toFacts(workout).map(({ label, note, value }) => (
          <div className={styles.row} key={label}>
            <Typography as="dt" tone="secondary" variant="bodyMd">
              {label}
            </Typography>
            <dd className={styles.value}>
              <Typography as="p" hasTabularNumbers variant="labelMd">
                {value}
              </Typography>
              {note && (
                <Typography as="p" tone="secondary" variant="bodySm">
                  {note}
                </Typography>
              )}
            </dd>
          </div>
        ))}
      </dl>
      {exercises.length > 0 && (
        <section aria-labelledby="workout-sets" className={styles.sets}>
          <Typography as="h3" id="workout-sets" variant="headingSm">
            {workoutDetailText.sets}
          </Typography>
          <ul>
            {exercises.map(({ name, sets }) => (
              <li className={styles.row} key={name}>
                <Typography variant="labelMd">{name}</Typography>
                <Typography className={styles.value} hasTabularNumbers tone="secondary" variant="bodyMd">
                  {sets}
                </Typography>
              </li>
            ))}
          </ul>
        </section>
      )}
      {workout.note && (
        <Typography as="p" tone="secondary" variant="bodyMd">
          {`Note: ${workout.note}`}
        </Typography>
      )}
    </article>
  )
}
