import { useState } from 'react'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'

import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { createExercise, getLastSets } from '@api/exercises/exercises.api'
import { movePlannedWorkout } from '@api/fitness/fitness.api'
import {
  createWorkout,
  createWorkoutSet,
  deleteWorkout,
  deleteWorkoutSet,
  finishWorkout,
  updateWorkoutSet,
} from '@api/workouts/workouts.api'

import type { TWorkout, TWorkoutSet, TWorkoutValues } from '@hooks/api/workouts/useWorkouts/useWorkouts.types'
import { useOptimisticSave } from '@hooks/useOptimisticSave/useOptimisticSave'

import { emptyWorkoutTitle, firstSet } from './useWorkoutLog.consts'
import type { ISetChange, IWorkoutLog, TNewExercise, TSetInput } from './useWorkoutLog.types'
import {
  findPlanItemId,
  isSameName,
  loadWorkoutLog,
  saveTrainingPlan,
  toPlannedSets,
  toPlannedWorkouts,
  toSetInput,
} from './useWorkoutLog.utils'

export const useWorkoutLog = (today: Date) => {
  const queryClient = useQueryClient()
  const router = useRouter()

  const queryKey = ['workout-log', toIsoDay(today)]
  const {
    data: log,
    isLoadingError: hasFailed,
    refetch: retry,
  } = useQuery({
    gcTime: 0,
    // Every saved set answers with the whole workout, so the seven requests of the log are not repeated each time.
    meta: { isKept: true },
    queryFn: () => loadWorkoutLog(today),
    queryKey,
  })
  const { save, unsaved } = useOptimisticSave()
  const [clientId] = useState(() => crypto.randomUUID())
  const [isSending, setIsSending] = useState(false)

  const active = log?.active
  const activeId = active?.id ?? ''

  const update = (change: Partial<IWorkoutLog>) =>
    queryClient.setQueryData<IWorkoutLog>(queryKey, (current) => current && { ...current, ...change })

  const show = (workout?: TWorkout) => update({ active: workout })

  const refresh = async () => {
    const { isError } = await retry()
    if (isError) {
      queryClient.resetQueries({ queryKey })
    }
  }

  const openWorkout = (workout: TWorkout) => router.push(`/fitness/workouts?id=${workout.id}`)

  const send = async (request: () => Promise<unknown>) => {
    if (isSending) {
      return
    }
    setIsSending(true)
    await save({ request })
    setIsSending(false)
  }

  const begin = (title: string, sets: Array<TSetInput>) =>
    send(async () => {
      show(
        await createWorkout({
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
    send(async () => show(await createWorkout({ clientId, kind: 'STRENGTH', title: emptyWorkoutTitle })))

  const sendSet = async ({ change, set }: ISetChange) =>
    show(await updateWorkoutSet({ ...toSetInput(set, change), id: activeId, setId: set.id }))

  const createSet = async (set: TSetInput) => show(await createWorkoutSet({ ...set, id: activeId }))

  const { mutateAsync: addExercise } = useMutation({
    mutationFn: async ({ bodyweight, name }: TNewExercise) => {
      const exercises = log?.exercises ?? []
      const known = exercises.find((exercise) => isSameName(exercise.name, name))
      const exercise = known ?? (await createExercise({ bodyweight, name }))
      if (!known) {
        update({ exercises: [...exercises, exercise] })
      }
      const [last = firstSet] = await getLastSets({ id: exercise.id })
      await createSet({
        bodyweight: exercise.bodyweight,
        completed: false,
        exerciseId: exercise.id,
        exerciseName: exercise.name,
        reps: last.reps,
        setNumber: 1,
        weightKg: exercise.bodyweight ? null : last.weightKg,
      })
    },
  })
  const { mutateAsync: changeSet } = useMutation({ mutationFn: sendSet })
  const { mutateAsync: discard } = useMutation({
    mutationFn: () => deleteWorkout({ id: activeId }),
    onSuccess: () => show(),
  })
  const { mutateAsync: logActivity } = useMutation({
    mutationFn: ({ distanceMeters, durationSeconds, note, startTime, title }: TWorkoutValues) =>
      createWorkout({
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
    onSuccess: openWorkout,
  })
  const { mutateAsync: moveWorkout } = useMutation({ mutationFn: movePlannedWorkout, onSuccess: refresh })
  const { mutateAsync: savePlan } = useMutation({ mutationFn: saveTrainingPlan, onSuccess: refresh })

  return {
    addExercise,
    addSet: (last: TWorkoutSet) =>
      send(() => createSet(toSetInput(last, { completed: false, setNumber: last.setNumber + 1 }))),
    changeSet,
    discard,
    finish: () => send(async () => openWorkout(await finishWorkout({ id: activeId }))),
    hasFailed,
    log,
    logActivity,
    moveWorkout,
    removeSet: (set: TWorkoutSet) => send(async () => show(await deleteWorkoutSet({ id: activeId, setId: set.id }))),
    repeatLast: (title: string) => begin(title, []),
    retry,
    savePlan,
    start,
    startEmpty,
    toggleSet: (set: TWorkoutSet) => send(() => sendSet({ change: { completed: !set.completed }, set })),
    unsaved,
  }
}
