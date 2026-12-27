import { countWorkouts, toDayState } from '@hooks/api/fitness/useTrainingCalendar/useTrainingCalendar.utils'

import { Typography } from '@atoms/Typography/Typography'

import { Section } from '@molecules/Section/Section'

import { TrainingRow } from '../TrainingRow/TrainingRow'
import { weekScheduleText } from './WeekSchedule.consts'
import type { IWeekScheduleProps } from './WeekSchedule.types'
import { toDayDetail } from './WeekSchedule.utils'

export const WeekSchedule = ({ today, week, workouts }: IWeekScheduleProps) => {
  const count = countWorkouts(week.weekSchedule)

  return (
    <Section
      aside={
        <Typography hasTabularNumbers tone="secondary" variant="bodyMd">
          {`${count.done} of ${count.workouts} done`}
        </Typography>
      }
      id="this-week"
      title={weekScheduleText.title}
    >
      <ol>
        {week.weekSchedule.map((day) => {
          const { date, summary } = day
          const moment = new Date(`${date}T00:00`)
          const restText = summary.recoveryDay ? weekScheduleText.recovery : weekScheduleText.noPlan

          return (
            <TrainingRow
              day={`${moment.toLocaleDateString('en-GB', { weekday: 'short' })} ${moment.getDate()}`}
              detail={summary.workoutTitle ? toDayDetail(day, { today, workouts }) : undefined}
              isToday={date === today}
              key={date}
              kind={summary.workoutTitle ? toDayState(summary, date < today).kind : undefined}
              title={summary.workoutTitle ?? restText}
            />
          )
        })}
      </ol>
    </Section>
  )
}
