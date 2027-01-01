import type { THabit, THabitSource, THabitValues } from '@hooks/api/habits/useHabits/useHabits.types'
import type { TFormErrors } from '@hooks/useFormSubmit/useFormSubmit.types'

import { habitFormText } from './HabitForm.consts'

export const readHabit = (data: FormData, habit?: THabit): THabitValues => ({
  name: String(data.get('name') ?? '').trim(),
  scheduledDays: data
    .getAll('days')
    .map(Number)
    .toSorted((first, second) => first - second),
  source: habit?.source ?? (data.get('source') as THabitSource),
})

export const validateHabit = ({ name, scheduledDays }: THabitValues): TFormErrors | undefined => {
  const errors: TFormErrors = {
    ...(!name && { name: habitFormText.nameError }),
    ...(scheduledDays.length === 0 && { scheduledDays: habitFormText.daysError }),
  }
  return Object.keys(errors).length > 0 ? errors : undefined
}
