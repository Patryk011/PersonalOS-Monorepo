import type { THabitDayStatus } from '@hooks/api/habits/useHabits/useHabits.types'

export const todayHabitsText = {
  all: 'All habits',
  title: 'Habits',
}

export const habitStatusText: Partial<Record<THabitDayStatus, string>> = {
  DONE: 'Done',
  SKIPPED: 'Skipped',
}
