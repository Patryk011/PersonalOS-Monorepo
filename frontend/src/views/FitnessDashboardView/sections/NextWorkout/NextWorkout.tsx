import { formatDay } from '@utils/formatDay/formatDay'
import { toHour } from '@utils/toHour/toHour'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { nextWorkoutText } from './NextWorkout.consts'
import type { INextWorkoutProps } from './NextWorkout.types'
import { toExerciseRows, toNextText } from './NextWorkout.utils'

import styles from './NextWorkout.module.scss'

export const NextWorkout = ({ active, next, onMove, onStart, timeZone }: INextWorkoutProps) => {
  const title = active?.title ?? next?.title ?? ''
  const last = active || next?.exercises.length ? undefined : next?.last
  const exercises = toExerciseRows({ active, next })

  return (
    <section aria-labelledby="next-workout" className={styles.nextWorkout}>
      <Typography as="p" hasTabularNumbers tone="secondary" variant="bodyMd">
        {active ? `In progress, started ${toHour(Date.parse(active.startedAt), timeZone)}` : next && toNextText(next)}
      </Typography>
      <Typography as="h2" id="next-workout" variant="headingXl">
        {title}
      </Typography>
      {exercises.length > 0 && (
        <ul>
          {exercises.map(({ name, plan }) => (
            <li className={styles.exercise} key={name}>
              <Typography variant="labelMd">{name}</Typography>
              <Typography className={styles.plan} hasTabularNumbers tone="secondary" variant="bodyMd">
                {plan}
              </Typography>
            </li>
          ))}
        </ul>
      )}
      {last && exercises.length > 0 && (
        <Typography as="p" tone="secondary" variant="bodySm">
          {`Sets and weights from ${formatDay(new Date(`${last.date}T00:00`))}.`}
        </Typography>
      )}
      <div className={styles.actions}>
        {active || next?.kind === 'OTHER' ? (
          <Button href="/fitness/workouts/log" icon={active ? 'play' : 'plus'}>
            {active ? nextWorkoutText.continue : nextWorkoutText.log}
          </Button>
        ) : (
          <Button icon="play" onClick={() => onStart(title)}>
            {nextWorkoutText.start}
          </Button>
        )}
        {!active && (
          <Button icon="calendar-days" onClick={onMove} variant="secondary">
            {nextWorkoutText.move}
          </Button>
        )}
      </div>
    </section>
  )
}
