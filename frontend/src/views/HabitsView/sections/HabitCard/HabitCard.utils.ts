import { toScheduleText } from '@utils/toScheduleText/toScheduleText'

import type { THabit } from '@hooks/api/habits/useHabits/useHabits.types'

import { habitCardText, sourceLooks } from './HabitCard.consts'
import type { IHabitCardProps } from './HabitCard.types'

export const toHabitText = ({ scheduledDays, source }: THabit, weekStartsOn: IHabitCardProps['weekStartsOn']) =>
  [toScheduleText(scheduledDays, weekStartsOn), sourceLooks[source]?.note].filter(Boolean).join('. ')

export const toStreakText = ({ currentStreak }: THabit) =>
  currentStreak > 0 ? `${currentStreak} in a row` : habitCardText.noStreak
