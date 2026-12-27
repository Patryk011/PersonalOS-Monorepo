import { useState } from 'react'

import { addDays } from '@utils/addDays/addDays'
import { formatDayRange } from '@utils/formatDayRange/formatDayRange'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { useTrainingCalendar } from '@hooks/api/fitness/useTrainingCalendar/useTrainingCalendar'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { FirstStep } from '@molecules/FirstStep/FirstStep'
import { LoadFailure } from '@molecules/LoadFailure/LoadFailure'
import { PeriodSwitch } from '@molecules/PeriodSwitch/PeriodSwitch'
import { UnsavedToast } from '@molecules/UnsavedToast/UnsavedToast'

import { WeeklyPlanDialog } from '@organisms/WeeklyPlanDialog/WeeklyPlanDialog'

import { TrainingWeek } from '../TrainingWeek/TrainingWeek'
import { firstPlanText, shownWeeks, trainingPeriodText } from './TrainingPeriod.consts'
import type { ITrainingPeriodProps } from './TrainingPeriod.types'
import { toCalendarHref } from './TrainingPeriod.utils'

import styles from './TrainingPeriod.module.scss'

export const TrainingPeriod = ({ from, today, weekStartsOn }: ITrainingPeriodProps) => {
  const { calendar, hasFailed, retry, savePlan, toggleDeload, unsaved } = useTrainingCalendar(
    Array.from({ length: shownWeeks }, (_, index) => toIsoDay(addDays(from, index * 7))),
  )
  const [isEditing, setIsEditing] = useState(false)

  const hasPlan = calendar?.plan.some(({ workoutTitle }) => workoutTitle)

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!calendar) {
    return (
      <div aria-busy="true" className={styles.trainingPeriod}>
        <Typography as="p" tone="secondary" variant="bodyMd">
          {trainingPeriodText.loading}
        </Typography>
        <div className={styles.block} />
      </div>
    )
  }

  return (
    <div className={styles.trainingPeriod}>
      {hasPlan ? (
        <>
          <div className={styles.bar}>
            <PeriodSwitch
              nextHref={toCalendarHref(addDays(from, shownWeeks * 7))}
              nextLabel={trainingPeriodText.next}
              previousHref={toCalendarHref(addDays(from, -shownWeeks * 7))}
              previousLabel={trainingPeriodText.previous}
              title={formatDayRange(from, addDays(from, shownWeeks * 7 - 1), 'long')}
            />
            <Button icon="pencil" onClick={() => setIsEditing(true)} variant="secondary">
              {trainingPeriodText.edit}
            </Button>
          </div>
          {calendar.weeks.map((week) => (
            <TrainingWeek key={week.weekFrom} onToggleDeload={() => toggleDeload(week)} today={today} week={week} />
          ))}
        </>
      ) : (
        <FirstStep description={firstPlanText.description} title={firstPlanText.title}>
          <Button icon="calendar-days" onClick={() => setIsEditing(true)}>
            {firstPlanText.start}
          </Button>
        </FirstStep>
      )}
      <WeeklyPlanDialog
        exercises={calendar.exercises}
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        onSave={savePlan}
        plan={calendar.plan}
        weekStartsOn={weekStartsOn}
      />
      {unsaved && <UnsavedToast onRetry={unsaved.retry} />}
    </div>
  )
}
