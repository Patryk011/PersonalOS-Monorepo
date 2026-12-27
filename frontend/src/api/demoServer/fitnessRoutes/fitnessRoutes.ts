import type { TSchemas } from '@api/api.types'

import type { IDemoRequest, IDemoScheduleOverride, IDemoState, IDemoWorkout, TDemoRoutes } from '../demoServer.types'
import {
  addSeconds,
  applyChanges,
  findById,
  listDays,
  moveDay,
  removeById,
  toInstant,
  toProblem,
  toText,
  toWeekStart,
} from '../demoServer.utils'
import {
  findLastByTitle,
  findLoadPercent,
  findPlan,
  findPlanDay,
  hasPlannedWorkout,
  listExerciseWorkouts,
  listWorkouts,
  repeatSets,
  syncWorkoutItem,
  toFitnessDay,
  toPlannedExercises,
  toPlannedPoint,
  toProgressPoint,
  toSet,
  toWorkout,
} from './fitnessRoutes.utils'

const defaultLoadPercent = 60

const shownWorkouts = 10

const findWorkout = ({ ids, state }: IDemoRequest) => findById(state.workouts, ids[0])

const respond = ({ state }: IDemoRequest, workout: IDemoWorkout) => {
  syncWorkoutItem(state, workout.planItemId)
  return toWorkout(state, workout, true)
}

const saveOverride = (state: IDemoState, override: IDemoScheduleOverride) => {
  state.scheduleOverrides = [...state.scheduleOverrides.filter(({ date }) => date !== override.date), override]
}

const toScheduleDay = (state: IDemoState, date: string): TSchemas['FitnessDayScheduleResponse'] => ({
  date,
  plannedExercises: toPlannedExercises(findPlanDay(state, date), findLoadPercent(state, date)),
  summary: toFitnessDay(state, date),
})

const findStartSets = (
  state: IDemoState,
  date: string,
  { repeatFromWorkoutId, repeatLastByTitle, sets, title }: TSchemas['CreateWorkoutRequest'],
) => {
  if (sets && sets.length > 0) {
    return sets.filter((set) => set !== null).map(toSet)
  }
  if (repeatFromWorkoutId) {
    return repeatSets(state, findById(state.workouts, repeatFromWorkoutId), date)
  }
  return repeatLastByTitle ? repeatSets(state, findLastByTitle(state, title), date) : []
}

export const fitnessRoutes: TDemoRoutes = {
  'DELETE /fitness/deload-weeks/:weekStart': ({ ids: [weekStart = ''], state }) => {
    delete state.fitnessDeloadWeeks[weekStart]
  },
  'DELETE /fitness/workouts/:id': (request) => {
    const { id, planItemId } = findWorkout(request)
    removeById(request.state.workouts, id)
    syncWorkoutItem(request.state, planItemId)
  },
  'DELETE /fitness/workouts/:id/sets/:setId': (request) => {
    const workout = findWorkout(request)
    removeById(workout.sets, request.ids[1])
    return respond(request, workout)
  },
  'GET /fitness/exercises': ({ state }) =>
    state.exercises.toSorted((first, second) => first.name.localeCompare(second.name)),
  'GET /fitness/exercises/:id/last-sets': ({ ids: [id], state }): Array<TSchemas['WorkoutSetResponse']> => {
    const exercise = findById(state.exercises, id)
    const [last] = listExerciseWorkouts(state, { exerciseId: exercise.id, exerciseName: exercise.name })
    return (last?.sets ?? []).map((set) => ({ ...set, lastReps: set.reps, lastWeightKg: set.weightKg }))
  },
  'GET /fitness/exercises/:id/progress': ({
    ids: [id],
    params: { limit = '12' },
    state,
    today,
  }): TSchemas['ExerciseProgressResponse'] => {
    const exercise = findById(state.exercises, id)
    const points = listExerciseWorkouts(state, { exerciseId: exercise.id, exerciseName: exercise.name })
      .slice(0, Number(limit))
      .map(toProgressPoint)
      .toReversed()
    return {
      bodyweight: exercise.bodyweight,
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      plannedToday: points.some(({ date }) => date === today) ? null : toPlannedPoint(state, exercise, today),
      points,
    }
  },
  'GET /fitness/summary': ({ params, state, today }): TSchemas['FitnessOverviewResponse'] => {
    const date = params.date ?? today
    const weekFrom = toWeekStart(date, state.settings.weekStartsOn)
    const weekTo = moveDay(weekFrom, 6)
    const loadPercent = findLoadPercent(state, date)
    return {
      activeWorkoutId: state.workouts.find(({ status }) => status === 'IN_PROGRESS')?.id ?? null,
      completedWorkoutsInWeek: listWorkouts(state, weekFrom, weekTo).filter(({ status }) => status === 'COMPLETED')
        .length,
      date,
      deloadWeek: loadPercent !== undefined,
      plannedWorkoutsInWeek: listDays(weekFrom, weekTo).filter((day) => hasPlannedWorkout(findPlanDay(state, day)))
        .length,
      recentWorkouts: listWorkouts(state, '', '9')
        .filter(({ status }) => status === 'COMPLETED')
        .slice(0, shownWorkouts)
        .map((workout) => toWorkout(state, workout)),
      today: toFitnessDay(state, date),
      weekFrom,
      weekLoadPercent: loadPercent ?? 100,
      weekSchedule: listDays(weekFrom, weekTo).map((day) => toScheduleDay(state, day)),
      weekTo,
    }
  },
  'GET /fitness/weekly-plan': ({ state }) => findPlan(state, '9') ?? [],
  'GET /fitness/workouts': ({ params: { from, to }, state, today }) =>
    listWorkouts(state, from ?? moveDay(to ?? today, -30), to ?? today).map((workout) => toWorkout(state, workout)),
  'GET /fitness/workouts/:id': (request) => toWorkout(request.state, findWorkout(request), true),
  'PATCH /fitness/workouts/:id': (request, { clearDistance, ...changes }: TSchemas['UpdateWorkoutRequest']) => {
    const workout = applyChanges(findWorkout(request), changes)
    return respond(request, clearDistance ? Object.assign(workout, { distanceMeters: null }) : workout)
  },
  'PATCH /fitness/workouts/:id/sets/:setId': (request, body: TSchemas['WorkoutSetInput']) => {
    const workout = findWorkout(request)
    const { id } = findById(workout.sets, request.ids[1])
    workout.sets = workout.sets.map((set) => (set.id === id ? { ...toSet(body), id } : set))
    return respond(request, workout)
  },
  'POST /fitness/deload-weeks': ({ state }, { loadPercent, weekStartDate }: TSchemas['DeloadWeekRequest']) => {
    state.fitnessDeloadWeeks[weekStartDate] = loadPercent ?? defaultLoadPercent
  },
  'POST /fitness/exercises': ({ state }, { bodyweight, name }: TSchemas['CreateExerciseRequest']) => {
    if (state.exercises.some((exercise) => exercise.name.toLowerCase() === name.trim().toLowerCase())) {
      throw toProblem(409, 'EXERCISE_ALREADY_EXISTS', 'An exercise with this name already exists')
    }
    const exercise = { bodyweight: Boolean(bodyweight), id: crypto.randomUUID(), name: name.trim() }
    state.exercises.push(exercise)
    return exercise
  },
  'POST /fitness/schedule/move': (
    { state },
    { fromDate, plannedTime, toDate }: TSchemas['MovePlannedWorkoutRequest'],
  ) => {
    const source = findPlanDay(state, fromDate)
    if (!source || !hasPlannedWorkout(source)) {
      throw toProblem(404, 'PLANNED_WORKOUT_NOT_FOUND', 'No workout is planned on this day.')
    }
    if (listWorkouts(state, fromDate, fromDate).length > 0) {
      throw toProblem(409, 'WORKOUT_ALREADY_STARTED', 'This workout has already been started.')
    }
    if (fromDate !== toDate) {
      if (hasPlannedWorkout(findPlanDay(state, toDate)) || listWorkouts(state, toDate, toDate).length > 0) {
        throw toProblem(409, 'TARGET_DATE_HAS_WORKOUT', 'That day already has a workout.')
      }
      saveOverride(state, {
        date: fromDate,
        plannedTime: null,
        recoveryDay: true,
        sourceDayOfWeek: null,
        workoutTitle: null,
      })
    }
    saveOverride(state, {
      date: toDate,
      plannedTime: plannedTime ?? source.plannedTime,
      recoveryDay: false,
      sourceDayOfWeek: source.dayOfWeek,
      workoutTitle: source.workoutTitle,
    })
    return toScheduleDay(state, toDate)
  },
  'POST /fitness/workouts': (request, body: TSchemas['CreateWorkoutRequest']) => {
    const { now, state, today } = request
    const { completed, distanceMeters, kind, note, planItemId, startTime, title } = body
    const date = body.date ?? today
    const durationSeconds = completed ? (body.durationSeconds ?? 0) : 0
    const startedAt = completed && startTime ? toInstant(date, startTime) : now.toISOString()
    const workout: IDemoWorkout = {
      date,
      distanceMeters: distanceMeters ?? null,
      durationSeconds,
      endedAt: completed ? addSeconds(startedAt, durationSeconds) : null,
      id: crypto.randomUUID(),
      kind,
      note: toText(note),
      planItemId: planItemId ?? null,
      sets: findStartSets(state, date, body),
      startedAt,
      status: completed ? 'COMPLETED' : 'IN_PROGRESS',
      title: title.trim(),
    }
    state.workouts.push(workout)
    return respond(request, workout)
  },
  'POST /fitness/workouts/:id/finish': (
    request,
    { distanceMeters, durationSeconds, note }: TSchemas['FinishWorkoutRequest'],
  ) => {
    const workout = findWorkout(request)
    const passed = Math.max(0, Math.floor((request.now.getTime() - Date.parse(workout.startedAt)) / 1000))
    return respond(
      request,
      applyChanges(workout, {
        distanceMeters,
        durationSeconds: durationSeconds ?? passed,
        endedAt: request.now.toISOString(),
        note,
        status: 'COMPLETED',
      }),
    )
  },
  'POST /fitness/workouts/:id/sets': (request, body: TSchemas['WorkoutSetInput']) => {
    const workout = findWorkout(request)
    workout.sets.push(toSet(body))
    return respond(request, workout)
  },
  'PUT /fitness/weekly-plan': ({ state, today }, { days }: TSchemas['SaveWeeklyPlanRequest']) => {
    const plan = {
      days: days.toSorted((first, second) => first.dayOfWeek - second.dayOfWeek),
      effectiveFrom: today,
    }
    state.weeklyPlans = [...state.weeklyPlans.filter(({ effectiveFrom }) => effectiveFrom !== today), plan]
    return plan.days
  },
}
