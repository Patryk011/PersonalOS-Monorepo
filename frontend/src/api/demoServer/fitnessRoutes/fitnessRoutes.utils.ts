import type { TSchemas } from '@api/api.types'

import type { IDemoState, IDemoWorkout, TDemoWorkoutSet } from '../demoServer.types'
import { compareText, isWithin, sumOf, toDayOfWeek, toWeekStart } from '../demoServer.utils'

const weightStep = 2.5

type TPlanDay = TSchemas['WeeklyPlanDayDto']

type TSetIdentity = Pick<TDemoWorkoutSet, 'exerciseId' | 'exerciseName'>

export const listWorkouts = ({ workouts }: IDemoState, from: string, to: string) =>
  workouts
    .filter(({ date }) => isWithin(date, from, to))
    .toSorted((first, second) => compareText(second.date, first.date) || compareText(second.startedAt, first.startedAt))

const listCompleted = (state: IDemoState) => listWorkouts(state, '', '9').filter(({ status }) => status === 'COMPLETED')

export const isSameExercise = (set: TSetIdentity, { exerciseId, exerciseName }: TSetIdentity) =>
  (exerciseId !== null && set.exerciseId === exerciseId) ||
  set.exerciseName.toLowerCase() === exerciseName.toLowerCase()

/** Newest first, with only the completed sets of the exercise and only the workouts that have them. */
export const listExerciseWorkouts = (state: IDemoState, exercise: TSetIdentity) =>
  listCompleted(state)
    .map((workout) => ({
      ...workout,
      sets: workout.sets
        .filter((set) => set.completed && isSameExercise(set, exercise))
        .toSorted((first, second) => first.setNumber - second.setNumber),
    }))
    .filter(({ sets }) => sets.length > 0)

const countVolume = (sets: ReadonlyArray<TDemoWorkoutSet>) =>
  sumOf(sets, ({ reps, weightKg }) => reps * (weightKg ?? 0))

export const toWorkout = (state: IDemoState, workout: IDemoWorkout, hasHints = false): TSchemas['WorkoutResponse'] => {
  const completed = workout.sets.filter((set) => set.completed)
  return {
    ...workout,
    exerciseCount: new Set(completed.map(({ exerciseName }) => exerciseName.toLowerCase())).size,
    sets: workout.sets.map((set) => {
      const last = hasHints ? listExerciseWorkouts(state, set).find(({ id }) => id !== workout.id)?.sets : undefined
      const hint = last?.find(({ setNumber }) => setNumber === set.setNumber) ?? last?.[0]
      return { ...set, lastReps: hint?.reps ?? null, lastWeightKg: hint?.weightKg ?? null }
    }),
    totalVolumeKg: countVolume(completed),
  }
}

export const toSet = ({
  bodyweight,
  clientId,
  completed,
  exerciseId,
  exerciseName,
  reps,
  setNumber,
  weightKg,
}: TSchemas['WorkoutSetInput']): TDemoWorkoutSet => ({
  bodyweight: Boolean(bodyweight),
  clientId: clientId ?? null,
  completed: completed ?? true,
  exerciseId: exerciseId ?? null,
  exerciseName: exerciseName.trim(),
  id: crypto.randomUUID(),
  reps,
  setNumber,
  weightKg: bodyweight ? null : (weightKg ?? null),
})

export const toDeloadWeight = (weightKg?: null | number, loadPercent = 100) => {
  if (typeof weightKg !== 'number') {
    return null
  }
  return loadPercent < 100 ? Math.round((weightKg * loadPercent) / 100 / weightStep) * weightStep : weightKg
}

export const findLoadPercent = ({ fitnessDeloadWeeks, settings }: IDemoState, day: string) =>
  fitnessDeloadWeeks[toWeekStart(day, settings.weekStartsOn)]

/** Sets of an earlier workout as a start for a new one: lighter in a deload week, never heavier after one. */
export const repeatSets = (state: IDemoState, source: IDemoWorkout | undefined, date: string) => {
  const isSourceLight = source !== undefined && findLoadPercent(state, source.date) !== undefined
  const loadPercent = isSourceLight ? undefined : findLoadPercent(state, date)
  return (source?.sets ?? []).map((set) => ({
    ...set,
    completed: false,
    id: crypto.randomUUID(),
    weightKg: toDeloadWeight(set.weightKg, loadPercent),
  }))
}

export const findLastByTitle = (state: IDemoState, title: string) =>
  listCompleted(state).find(
    (workout) =>
      workout.title.toLowerCase() === title.trim().toLowerCase() && findLoadPercent(state, workout.date) === undefined,
  )

export const syncWorkoutItem = ({ planItems, workouts }: IDemoState, planItemId: null | string) => {
  const item = planItems.find(({ id }) => id === planItemId)
  if (!item) {
    return
  }
  const linked = workouts.filter((workout) => workout.planItemId === planItemId)
  const completed = linked.filter(({ status }) => status === 'COMPLETED')
  item.actualSeconds = completed.length > 0 ? sumOf(completed, ({ durationSeconds }) => durationSeconds) : null
  item.status = completed.length > 0 ? 'DONE' : 'PLANNED'
  if (linked.some(({ status }) => status === 'IN_PROGRESS')) {
    item.status = 'RUNNING'
  }
}

export const findPlan = ({ weeklyPlans }: IDemoState, day: string) =>
  weeklyPlans
    .filter(({ effectiveFrom }) => effectiveFrom <= day)
    .toSorted((first, second) => compareText(second.effectiveFrom, first.effectiveFrom))[0]?.days

export const findPlanDay = (state: IDemoState, day: string): TPlanDay | undefined => {
  const plan = findPlan(state, day)
  const override = state.scheduleOverrides.find(({ date }) => date === day)
  if (!override) {
    return plan?.find(({ dayOfWeek }) => dayOfWeek === toDayOfWeek(day))
  }
  const source = plan?.find(({ dayOfWeek }) => dayOfWeek === override.sourceDayOfWeek)
  return {
    dayOfWeek: override.sourceDayOfWeek ?? toDayOfWeek(day),
    exercises: source?.exercises ?? [],
    kind: source?.kind ?? 'STRENGTH',
    plannedTime: override.plannedTime,
    recoveryDay: override.recoveryDay,
    workoutTitle: override.workoutTitle,
  }
}

export const hasPlannedWorkout = (planDay?: TPlanDay) => Boolean(planDay?.workoutTitle) && !planDay?.recoveryDay

export const toPlannedExercises = (planDay?: TPlanDay, loadPercent?: number) =>
  hasPlannedWorkout(planDay)
    ? (planDay?.exercises ?? []).map((exercise) => ({
        ...exercise,
        weightKg: exercise.bodyweight ? null : toDeloadWeight(exercise.weightKg, loadPercent),
      }))
    : []

export const toFitnessDay = (state: IDemoState, day: string): TSchemas['DashboardFitnessSummary'] => {
  const planDay = findPlanDay(state, day)
  const workouts = listWorkouts(state, day, day)
  const completed = workouts.find(({ status }) => status === 'COMPLETED')
  const workout = completed ?? workouts[0]
  const deloadWeek = findLoadPercent(state, day) !== undefined
  if (workout) {
    return {
      completedWorkoutId: completed?.id ?? null,
      deloadWeek,
      plannedTime: planDay?.plannedTime ?? null,
      recoveryDay: false,
      status: completed ? 'DONE' : 'RUNNING',
      workoutTitle: workout.title,
    }
  }
  const isPlanned = hasPlannedWorkout(planDay)
  return {
    completedWorkoutId: null,
    deloadWeek,
    plannedTime: isPlanned ? (planDay?.plannedTime ?? null) : null,
    recoveryDay: planDay?.recoveryDay ?? false,
    status: isPlanned ? 'PLANNED' : null,
    workoutTitle: isPlanned ? (planDay?.workoutTitle ?? null) : null,
  }
}

export const toProgressPoint = ({
  date,
  id,
  sets,
}: Pick<IDemoWorkout, 'date' | 'id' | 'sets'>): TSchemas['ExerciseProgressPoint'] => {
  const weights = sets.flatMap(({ weightKg }) => weightKg ?? [])
  const maxWeightKg = weights.length > 0 ? Math.max(...weights) : null
  return {
    date,
    maxWeightKg,
    repsAtMaxWeight: Math.max(...sets.filter(({ weightKg }) => weightKg === maxWeightKg).map(({ reps }) => reps)),
    totalReps: sumOf(sets, ({ reps }) => reps),
    totalSets: sets.length,
    totalVolumeKg: countVolume(sets),
    workoutId: id,
  }
}

export const toPlannedPoint = (
  state: IDemoState,
  { bodyweight, id, name }: TSchemas['ExerciseResponse'],
  today: string,
): null | TSchemas['ExercisePlannedPoint'] => {
  const planned = toPlannedExercises(findPlanDay(state, today), findLoadPercent(state, today)).find((exercise) =>
    isSameExercise(
      { exerciseId: exercise.exerciseId ?? null, exerciseName: exercise.exerciseName },
      { exerciseId: id, exerciseName: name },
    ),
  )
  if (!planned) {
    return null
  }
  const weightKg = bodyweight ? null : planned.weightKg
  const totalReps = planned.sets * planned.reps
  return {
    date: today,
    reps: planned.reps,
    totalReps,
    totalSets: planned.sets,
    totalVolumeKg: totalReps * (weightKg ?? 0),
    weightKg,
  }
}
