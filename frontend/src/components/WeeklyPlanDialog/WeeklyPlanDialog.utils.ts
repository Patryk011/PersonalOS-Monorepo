import type { TFormErrors } from '@hooks/useFormSubmit/useFormSubmit.types'
import type { TTrainingDay } from '@hooks/useWorkoutLog/useWorkoutLog.types'

import type { IWeeklyPlanDialogProps } from './WeeklyPlanDialog.types'

const monday = new Date('2027-01-04T00:00')

export const toDayName = (dayOfWeek: number) =>
  new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + dayOfWeek - 1).toLocaleDateString('en-GB', {
    weekday: 'long',
  })

export const toWeekDraft = ({
  plan,
  weekStartsOn,
}: Pick<IWeeklyPlanDialogProps, 'plan' | 'weekStartsOn'>): ReadonlyArray<TTrainingDay> =>
  (weekStartsOn === 'SUNDAY' ? [7, 1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5, 6, 7]).map((dayOfWeek) => {
    const day = plan.find((planned) => planned.dayOfWeek === dayOfWeek)
    return day?.workoutTitle
      ? { ...day, recoveryDay: false }
      : { dayOfWeek, kind: 'STRENGTH', plannedTime: null, recoveryDay: true, workoutTitle: null }
  })

export const validateWeek = (days: ReadonlyArray<TTrainingDay>, nameError: string): TFormErrors | undefined => {
  const unnamed = days.filter(({ recoveryDay, workoutTitle }) => !recoveryDay && !workoutTitle?.trim())
  return unnamed.length > 0
    ? Object.fromEntries(unnamed.map(({ dayOfWeek }) => [`name-${dayOfWeek}`, nameError]))
    : undefined
}
