import { readNumber } from '@utils/readNumber/readNumber'

import type { TPlannedExercise, TTrainingDay } from '@hooks/api/workouts/useWorkoutLog/useWorkoutLog.types'
import { isSameName } from '@hooks/api/workouts/useWorkoutLog/useWorkoutLog.utils'
import type { TFormErrors } from '@hooks/useFormSubmit/useFormSubmit.types'

import { mostKilograms, mostReps, mostSets } from './WeeklyPlanDialog.consts'
import type { IDayDraft, IExerciseDraft, IWeeklyPlanDialogProps, TWeeklyPlanText } from './WeeklyPlanDialog.types'

const monday = new Date('2027-01-04T00:00')

export const toDayName = (dayOfWeek: number) =>
  new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + dayOfWeek - 1).toLocaleDateString('en-GB', {
    weekday: 'long',
  })

export const toNewExercise = (): IExerciseDraft => ({
  id: crypto.randomUUID(),
  name: '',
  reps: '8',
  sets: '3',
  weight: '',
})

const toExerciseDraft = ({ exerciseName, reps, sets, weightKg }: TPlannedExercise): IExerciseDraft => ({
  id: crypto.randomUUID(),
  name: exerciseName,
  reps: String(reps),
  sets: String(sets),
  weight: String(weightKg ?? ''),
})

export const toWeekDraft = ({
  plan,
  weekStartsOn,
}: Pick<IWeeklyPlanDialogProps, 'plan' | 'weekStartsOn'>): ReadonlyArray<IDayDraft> =>
  (weekStartsOn === 'SUNDAY' ? [7, 1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5, 6, 7]).map((dayOfWeek) => {
    const day = plan.find((planned) => planned.dayOfWeek === dayOfWeek)
    return day?.workoutTitle
      ? { ...day, exercises: (day.exercises ?? []).map(toExerciseDraft), recoveryDay: false }
      : { dayOfWeek, exercises: [], kind: 'STRENGTH', plannedTime: null, recoveryDay: true, workoutTitle: null }
  })

const isWholeUpTo = (value: string, most: number) => {
  const count = readNumber(value)
  return Number.isInteger(count) && count >= 1 && count <= most
}

const validateExercise = (
  { id, name, reps, sets, weight }: IExerciseDraft,
  before: ReadonlyArray<IExerciseDraft>,
  text: TWeeklyPlanText,
): TFormErrors => ({
  ...(before.some((exercise) => isSameName(exercise.name, name)) && { [`exercise-${id}`]: text.exerciseUsedError }),
  ...(!name.trim() && { [`exercise-${id}`]: text.exerciseError }),
  ...(!isWholeUpTo(sets, mostSets) && { [`sets-${id}`]: text.setsError }),
  ...(!isWholeUpTo(reps, mostReps) && { [`reps-${id}`]: text.repsError }),
  ...(weight.trim() && !(readNumber(weight) <= mostKilograms) && { [`weight-${id}`]: text.weightError }),
})

export const hasExercises = ({ kind, recoveryDay }: Pick<IDayDraft, 'kind' | 'recoveryDay'>) =>
  !recoveryDay && kind !== 'OTHER'

export const validateExercises = (day: IDayDraft, text: TWeeklyPlanText): TFormErrors =>
  hasExercises(day)
    ? Object.assign(
        {},
        ...day.exercises.map((exercise, index) => validateExercise(exercise, day.exercises.slice(0, index), text)),
      )
    : {}

export const validateWeek = (days: ReadonlyArray<IDayDraft>, text: TWeeklyPlanText): TFormErrors | undefined => {
  const errors: TFormErrors = Object.assign(
    {},
    ...days.map((day) => ({
      ...(!day.recoveryDay && !day.workoutTitle?.trim() && { [`name-${day.dayOfWeek}`]: text.nameError }),
      ...validateExercises(day, text),
    })),
  )
  return Object.keys(errors).length > 0 ? errors : undefined
}

export const toTrainingDay = (day: IDayDraft): TTrainingDay => ({
  ...day,
  exercises: hasExercises(day)
    ? day.exercises.map(({ name, reps, sets, weight }) => ({
        bodyweight: !weight.trim(),
        exerciseName: name.trim(),
        reps: Number(reps),
        sets: Number(sets),
        weightKg: weight.trim() ? readNumber(weight) : null,
      }))
    : [],
  workoutTitle: day.workoutTitle?.trim() ?? null,
})
