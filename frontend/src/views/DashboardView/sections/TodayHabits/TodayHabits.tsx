import { useHabits } from '@hooks/api/habits/useHabits/useHabits'

import { Button } from '@atoms/Button/Button'
import { Checkbox } from '@atoms/Checkbox/Checkbox'
import { Typography } from '@atoms/Typography/Typography'

import { Section } from '@molecules/Section/Section'
import { UnsavedToast } from '@molecules/UnsavedToast/UnsavedToast'

import { habitStatusText, todayHabitsText } from './TodayHabits.consts'
import type { ITodayHabitsProps } from './TodayHabits.types'

import styles from './TodayHabits.module.scss'

export const TodayHabits = ({ today }: ITodayHabitsProps) => {
  const { habits = [], markDay, unsaved } = useHabits(today, today)

  const planned = habits.flatMap((habit) =>
    habit.days.filter(({ status }) => status !== 'OFF').map((day) => ({ day, habit })),
  )

  if (planned.length === 0) {
    return null
  }

  return (
    <Section
      aside={
        <Button href="/habits" isSmall variant="secondary">
          {todayHabitsText.all}
        </Button>
      }
      id="today-habits"
      title={todayHabitsText.title}
    >
      <ul>
        {planned.map(({ day, habit }) => {
          const { currentStreak, id, name, source } = habit
          const isDone = day.status === 'DONE'

          return (
            <li className={styles.row} key={id}>
              <Checkbox
                checked={isDone}
                disabled={source !== 'MANUAL'}
                id={`habit-${id}`}
                onChange={() => markDay(habit, day, isDone ? null : 'DONE')}
              />
              <Typography
                as="label"
                className={styles.name}
                htmlFor={`habit-${id}`}
                tone={isDone ? 'secondary' : undefined}
                variant="labelMd"
              >
                {name}
              </Typography>
              <Typography hasTabularNumbers tone="secondary" variant="bodySm">
                {day.status === 'SKIPPED' || currentStreak === 0
                  ? habitStatusText[day.status]
                  : `${currentStreak} in a row`}
              </Typography>
            </li>
          )
        })}
      </ul>
      {unsaved && <UnsavedToast onRetry={unsaved.retry} />}
    </Section>
  )
}
