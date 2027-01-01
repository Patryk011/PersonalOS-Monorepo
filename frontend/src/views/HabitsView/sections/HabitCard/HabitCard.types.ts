import type { THabit, THabitDay, THabitMark } from '@hooks/api/habits/useHabits/useHabits.types'

import type { TSettings } from '@providers/SessionProvider/SessionProvider.types'

import type { TIconName, TModuleTone } from '@atoms/Icon/Icon.types'

export interface IHabitCardProps {
  habit: THabit
  onEdit: () => void
  onMark: (day: THabitDay, mark: null | THabitMark) => void
  weekStartsOn: TSettings['weekStartsOn']
}

export interface IHabitSourceLook {
  icon: TIconName
  note: string
  tone: TModuleTone
}
