import { formatDay } from '@utils/formatDay/formatDay'
import { toHour } from '@utils/toHour/toHour'

import { groupSets, toSetsPlan } from '@hooks/useWorkouts/useWorkouts.utils'

import { Button } from '@ui/Button/Button'
import { Typography } from '@ui/Typography/Typography'

import { nextWorkoutText } from './NextWorkout.consts'
import type { INextWorkoutProps } from './NextWorkout.types'
import { toNextText } from './NextWorkout.utils'

import styles from './NextWorkout.module.scss'

export const NextWorkout = ({ active, next, onStart, timeZone }: INextWorkoutProps) => {
  const title = active?.title ?? next?.title ?? ''
  const last = active ? undefined : next?.last
  const exercises = groupSets((active ?? last)?.sets ?? [])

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
          {exercises.map(({ name, sets }) => (
            <li className={styles.exercise} key={name}>
              <Typography variant="labelMd">{name}</Typography>
              <Typography className={styles.plan} hasTabularNumbers tone="secondary" variant="bodyMd">
                {toSetsPlan(sets)}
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
      {active || next?.kind === 'OTHER' ? (
        <Button className={styles.action} href="/fitness/workouts/log" icon={active ? 'play' : 'plus'}>
          {active ? nextWorkoutText.continue : nextWorkoutText.log}
        </Button>
      ) : (
        <Button className={styles.action} icon="play" onClick={() => onStart(title)}>
          {nextWorkoutText.start}
        </Button>
      )}
    </section>
  )
}
