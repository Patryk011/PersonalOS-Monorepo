import { useState } from 'react'

import { useRouter } from 'next/navigation'

import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { useWorkoutLog } from '@hooks/api/workouts/useWorkoutLog/useWorkoutLog'
import { toPlannedWorkouts } from '@hooks/api/workouts/useWorkoutLog/useWorkoutLog.utils'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { FirstStep } from '@molecules/FirstStep/FirstStep'
import { LoadFailure } from '@molecules/LoadFailure/LoadFailure'
import { UnsavedToast } from '@molecules/UnsavedToast/UnsavedToast'

import { WeeklyPlanDialog } from '@organisms/WeeklyPlanDialog/WeeklyPlanDialog'

import { MoveDialog } from '../MoveDialog/MoveDialog'
import { NextWorkout } from '../NextWorkout/NextWorkout'
import { RecentWorkouts } from '../RecentWorkouts/RecentWorkouts'
import { WeekSchedule } from '../WeekSchedule/WeekSchedule'
import { fitnessOverviewText } from './FitnessOverview.consts'
import type { IFitnessOverviewProps } from './FitnessOverview.types'
import { fitnessOverviewVariants } from './FitnessOverview.variants'

import styles from './FitnessOverview.module.scss'

export const FitnessOverview = ({ timeZone, today, weekStartsOn }: IFitnessOverviewProps) => {
  const router = useRouter()
  const { hasFailed, log, moveWorkout, retry, savePlan, start, unsaved } = useWorkoutLog(today)
  const [isMoving, setIsMoving] = useState(false)
  const [isPlanning, setIsPlanning] = useState(false)

  const next = log && toPlannedWorkouts(log, today).at(0)
  const hasTraining = log !== undefined && (next !== undefined || log.week.recentWorkouts.length > 0)

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!log) {
    return (
      <div aria-busy="true" className={styles.main}>
        <Typography as="p" tone="secondary" variant="bodyMd">
          {fitnessOverviewText.loading}
        </Typography>
        <div className={styles.block} />
      </div>
    )
  }

  return (
    <div className={fitnessOverviewVariants({ isSplit: hasTraining })}>
      <div className={styles.main}>
        {log.active || next ? (
          <NextWorkout
            active={log.active}
            next={next}
            onMove={() => setIsMoving(true)}
            onStart={(title) => start(title, () => router.push('/fitness/workouts/log'))}
            timeZone={timeZone}
          />
        ) : (
          <FirstStep description={fitnessOverviewText.planDescription} title={fitnessOverviewText.planTitle}>
            <Button icon="calendar-days" onClick={() => setIsPlanning(true)}>
              {fitnessOverviewText.plan}
            </Button>
            <Button href="/fitness/workouts/log" icon="plus" variant="secondary">
              {fitnessOverviewText.log}
            </Button>
          </FirstStep>
        )}
        {log.week.recentWorkouts.length > 0 && <RecentWorkouts workouts={log.week.recentWorkouts} />}
      </div>
      {hasTraining && <WeekSchedule today={toIsoDay(today)} week={log.week} workouts={log.workouts} />}
      {next && (
        <MoveDialog
          isOpen={isMoving}
          onClose={() => setIsMoving(false)}
          onMove={moveWorkout}
          today={toIsoDay(today)}
          workout={next}
        />
      )}
      <WeeklyPlanDialog
        exercises={log.exercises}
        isOpen={isPlanning}
        onClose={() => setIsPlanning(false)}
        onSave={savePlan}
        plan={log.plan}
        weekStartsOn={weekStartsOn}
      />
      {unsaved && <UnsavedToast onRetry={unsaved.retry} />}
    </div>
  )
}
