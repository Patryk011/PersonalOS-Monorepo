import { useState } from 'react'

import { useRouter } from 'next/navigation'

import { apiRequest } from '@services/api/apiRequest'

import { useLoad } from '../useLoad/useLoad'
import { useOptimisticSave } from '../useOptimisticSave/useOptimisticSave'
import type { TWorkout, TWorkoutSet, TWorkoutValues } from '../useWorkouts/useWorkouts.types'
import { emptyWorkoutTitle, firstSet } from './useWorkoutLog.consts'
import type { TNewExercise, TSetInput, TTrainingDay, TWorkoutMove } from './useWorkoutLog.types'
import {
  findPlanItemId,
  isSameName,
  loadWorkoutLog,
  saveWeeklyPlan,
  toPlannedSets,
  toPlannedWorkouts,
  toSetInput,
} from './useWorkoutLog.utils'

export const useWorkoutLog = (today: Date) => {
  const router = useRouter()

  const { data: log, hasFailed, retry, update } = useLoad(() => loadWorkoutLog(today))
  const { save, unsaved } = useOptimisticSave()
  const [clientId] = useState(() => crypto.randomUUID())
  const [isSending, setIsSending] = useState(false)

  const active = log?.active
  const activeId = active?.id ?? ''

  const show = (workout?: TWorkout) => update((current) => ({ ...current, active: workout }))

  const openWorkout = (workout: TWorkout) => router.push(`/fitness/workouts?id=${workout.id}`)

  const send = async (request: () => Promise<void>) => {
    if (isSending) {
      return
    }
    setIsSending(true)
    await save({ request, show: () => undefined, undo: () => undefined })
    setIsSending(false)
  }

  const begin = (title: string, sets: Array<TSetInput>) =>
    send(async () => {
      show(
        await apiRequest('post', '/api/v1/fitness/workouts', {
          clientId,
          kind: 'STRENGTH',
          planItemId: findPlanItemId(log?.planItems ?? [], title),
          title,
          ...(sets.length > 0 ? { sets } : { repeatLastByTitle: true }),
        }),
      )
      router.push('/fitness/workouts/log')
    })

  const start = (title: string) => {
    const planned = log && toPlannedWorkouts(log, today).find((workout) => isSameName(workout.title, title))
    return begin(title, toPlannedSets(planned?.exercises ?? []))
  }

  const startEmpty = () =>
    send(async () =>
      show(
        await apiRequest('post', '/api/v1/fitness/workouts', { clientId, kind: 'STRENGTH', title: emptyWorkoutTitle }),
      ),
    )

  const logActivity = async ({ distanceMeters, durationSeconds, note, startTime, title }: TWorkoutValues) =>
    openWorkout(
      await apiRequest('post', '/api/v1/fitness/workouts', {
        clientId,
        completed: true,
        distanceMeters,
        durationSeconds,
        kind: 'OTHER',
        note,
        planItemId: findPlanItemId(log?.planItems ?? [], title),
        startTime,
        title,
      }),
    )

  const changeSet = async (set: TWorkoutSet, change: Partial<TSetInput>) =>
    show(
      await apiRequest('patch', '/api/v1/fitness/workouts/{id}/sets/{setId}', toSetInput(set, change), [
        activeId,
        set.id,
      ]),
    )

  const createSet = async (set: TSetInput) =>
    show(await apiRequest('post', '/api/v1/fitness/workouts/{id}/sets', set, activeId))

  const moveWorkout = async (move: TWorkoutMove) => {
    await apiRequest('post', '/api/v1/fitness/schedule/move', move)
    await loadWorkoutLog(today).then((next) => update(() => next), retry)
  }

  const savePlan = async (days: Array<TTrainingDay>) => {
    await saveWeeklyPlan(days)
    retry()
  }

  const addExercise = async ({ bodyweight, name }: TNewExercise) => {
    const known = log?.exercises.find((exercise) => isSameName(exercise.name, name))
    const exercise = known ?? (await apiRequest('post', '/api/v1/fitness/exercises', { bodyweight, name }))
    if (!known) {
      update((current) => ({ ...current, exercises: [...current.exercises, exercise] }))
    }
    const [last = firstSet] = await apiRequest(
      'get',
      '/api/v1/fitness/exercises/{id}/last-sets',
      undefined,
      exercise.id,
    )
    await createSet({
      bodyweight: exercise.bodyweight,
      completed: false,
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      reps: last.reps,
      setNumber: 1,
      weightKg: exercise.bodyweight ? null : last.weightKg,
    })
  }

  return {
    addExercise,
    addSet: (last: TWorkoutSet) =>
      send(() => createSet(toSetInput(last, { completed: false, setNumber: last.setNumber + 1 }))),
    changeSet,
    discard: async () => {
      await apiRequest('delete', '/api/v1/fitness/workouts/{id}', undefined, activeId)
      show()
    },
    finish: () =>
      send(async () => openWorkout(await apiRequest('post', '/api/v1/fitness/workouts/{id}/finish', {}, activeId))),
    hasFailed,
    log,
    logActivity,
    moveWorkout,
    removeSet: (set: TWorkoutSet) =>
      send(async () =>
        show(await apiRequest('delete', '/api/v1/fitness/workouts/{id}/sets/{setId}', undefined, [activeId, set.id])),
      ),
    repeatLast: (title: string) => begin(title, []),
    retry,
    savePlan,
    start,
    startEmpty,
    toggleSet: (set: TWorkoutSet) => send(() => changeSet(set, { completed: !set.completed })),
    unsaved,
  }
}
