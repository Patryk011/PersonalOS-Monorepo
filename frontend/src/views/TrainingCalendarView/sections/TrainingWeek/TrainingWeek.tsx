import { countWorkouts, toDayState } from '@hooks/api/fitness/useTrainingCalendar/useTrainingCalendar.utils'

import { Button } from '@atoms/Button/Button'
import { PlanBar } from '@atoms/PlanBar/PlanBar'
import { PlanMark } from '@atoms/PlanMark/PlanMark'
import { Typography } from '@atoms/Typography/Typography'

import { trainingWeekText } from './TrainingWeek.consts'
import type { ITrainingWeekProps } from './TrainingWeek.types'
import { toWeekHeading, toWeekNote } from './TrainingWeek.utils'
import { dateVariants } from './TrainingWeek.variants'

import styles from './TrainingWeek.module.scss'

export const TrainingWeek = ({ onToggleDeload, today, week }: ITrainingWeekProps) => {
  const { deloadWeek, weekFrom, weekLoadPercent, weekSchedule, weekTo } = week

  const { done, workouts } = countWorkouts(weekSchedule)
  const headingId = `week-${weekFrom}`

  return (
    <section aria-labelledby={headingId} className={styles.trainingWeek}>
      <div className={styles.header}>
        <div>
          <Typography as="h3" id={headingId} variant="headingSm">
            {toWeekHeading(week, today)}
          </Typography>
          <Typography as="p" hasTabularNumbers tone="secondary" variant="bodySm">
            {toWeekNote(week)}
          </Typography>
          {weekTo >= today && (
            <Button className={styles.toggle} isSmall onClick={onToggleDeload} variant="ghost">
              {deloadWeek ? trainingWeekText.normal : trainingWeekText.deload}
            </Button>
          )}
        </div>
        <div className={styles.load}>
          <Typography hasTabularNumbers tone="secondary" variant="bodySm">
            {`Planned load ${weekLoadPercent}%`}
          </Typography>
          <div style={{ width: `${weekLoadPercent}%` }}>
            <PlanBar actualPercent={(done / (workouts || 1)) * 100} tone="fitness" />
          </div>
        </div>
      </div>
      <ol className={styles.days}>
        {weekSchedule.map(({ date, summary }) => {
          const isToday = date === today
          const day = new Date(`${date}T00:00`)
          const state = toDayState(summary, date < today)

          return (
            <li aria-current={isToday ? 'date' : undefined} className={styles.day} key={date}>
              <Typography
                className={dateVariants({ isToday })}
                hasTabularNumbers
                tone={isToday ? undefined : 'secondary'}
                variant="labelSm"
              >
                {`${day.toLocaleDateString('en-GB', { weekday: 'short' })} ${day.getDate()}`}
              </Typography>
              {summary.workoutTitle ? (
                <>
                  <Typography variant="labelMd">{summary.workoutTitle}</Typography>
                  <PlanMark kind={state.kind} tone="fitness">
                    {state.label}
                  </PlanMark>
                </>
              ) : (
                <Typography tone="secondary" variant="bodyMd">
                  {summary.recoveryDay ? trainingWeekText.recovery : trainingWeekText.noPlan}
                </Typography>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
