import { formatShortDay } from '@utils/formatShortDay/formatShortDay'

import { toWorkoutLength, toWorkoutTotal } from '@hooks/api/workouts/useWorkouts/useWorkouts.utils'

import { Icon } from '@atoms/Icon/Icon'
import { NavLink } from '@atoms/NavLink/NavLink'
import { Typography } from '@atoms/Typography/Typography'

import { workoutLedgerText } from './WorkoutLedger.consts'
import type { IWorkoutLedgerProps } from './WorkoutLedger.types'
import { toWorkoutNote } from './WorkoutLedger.utils'
import { rowVariants } from './WorkoutLedger.variants'

import styles from './WorkoutLedger.module.scss'

export const WorkoutLedger = ({ shownId, workouts }: IWorkoutLedgerProps) => (
  <div className={styles.ledger}>
    <Typography aria-hidden="true" as="div" className={styles.head} tone="secondary" variant="labelSm">
      <span>{workoutLedgerText.date}</span>
      <span>{workoutLedgerText.workout}</span>
      <span className={styles.end}>{workoutLedgerText.duration}</span>
      <span className={styles.end}>{workoutLedgerText.total}</span>
    </Typography>
    <ul>
      {workouts.map((workout) => {
        const { date, id, title } = workout
        const total = toWorkoutTotal(workout)

        return (
          <li className={styles.item} key={id}>
            <NavLink className={rowVariants({ isShown: id === shownId })} href={`/fitness/workouts?id=${id}`}>
              <Typography hasTabularNumbers tone="secondary" variant="bodyMd">
                {formatShortDay(new Date(`${date}T00:00`))}
              </Typography>
              <div className={styles.name}>
                <Typography as="p" variant="labelMd">
                  {title}
                </Typography>
                <Typography as="p" className={styles.note} hasTabularNumbers tone="secondary" variant="bodySm">
                  {toWorkoutNote(workout)}
                </Typography>
              </div>
              <div className={styles.amounts}>
                <Typography className={styles.end} hasTabularNumbers variant="bodyMd">
                  <span className={styles.label}>{workoutLedgerText.duration} </span>
                  {toWorkoutLength(workout)}
                </Typography>
                <Typography className={styles.end} hasTabularNumbers variant="bodyMd">
                  {total && (
                    <>
                      <span className={styles.label}>{workoutLedgerText.total} </span>
                      {total}
                    </>
                  )}
                </Typography>
              </div>
              <Icon name="chevron-right" size="sm" />
            </NavLink>
          </li>
        )
      })}
    </ul>
  </div>
)
