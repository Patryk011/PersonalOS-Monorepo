import { useRouter } from 'next/navigation'

import { useWorkoutLog } from '@hooks/api/workouts/useWorkoutLog/useWorkoutLog'
import type { TWorkout } from '@hooks/api/workouts/useWorkouts/useWorkouts.types'

import { Typography } from '@atoms/Typography/Typography'

import { LoadFailure } from '@molecules/LoadFailure/LoadFailure'
import { UnsavedToast } from '@molecules/UnsavedToast/UnsavedToast'

import { ActiveWorkout } from '../ActiveWorkout/ActiveWorkout'
import { LogStart } from '../LogStart/LogStart'
import { workoutLogText } from './WorkoutLog.consts'
import type { IWorkoutLogProps } from './WorkoutLog.types'

import styles from './WorkoutLog.module.scss'

export const WorkoutLog = ({ timeZone, today }: IWorkoutLogProps) => {
  const router = useRouter()
  const {
    addExercise,
    addSet,
    changeSet,
    discard,
    finish,
    hasFailed,
    log,
    logActivity,
    removeSet,
    repeatLast,
    retry,
    start,
    startEmpty,
    toggleSet,
    unsaved,
  } = useWorkoutLog(today)

  const openWorkout = ({ id }: TWorkout) => router.push(`/fitness/workouts?id=${id}`)

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!log) {
    return (
      <div aria-busy="true" className={styles.workoutLog}>
        <Typography as="p" tone="secondary" variant="bodyMd">
          {workoutLogText.loading}
        </Typography>
        <div className={styles.block} />
      </div>
    )
  }

  return (
    <div className={styles.workoutLog}>
      {log.active ? (
        <ActiveWorkout
          exercises={log.exercises}
          loadPercent={log.week.weekLoadPercent}
          onAddExercise={addExercise}
          onAddSet={addSet}
          onChangeSet={changeSet}
          onDiscard={discard}
          onFinish={() => finish(openWorkout)}
          onRemoveSet={removeSet}
          onToggleSet={toggleSet}
          timeZone={timeZone}
          workout={log.active}
        />
      ) : (
        <LogStart
          log={log}
          onLogActivity={(activity) => logActivity(activity, { onSuccess: openWorkout })}
          onRepeat={repeatLast}
          onStart={start}
          onStartEmpty={startEmpty}
          today={today}
        />
      )}
      {unsaved && <UnsavedToast onRetry={unsaved.retry} />}
    </div>
  )
}
