import type { THabitDayStatus, THabitSource } from '@hooks/api/habits/useHabits/useHabits.types'

import type { TIconName } from '@atoms/Icon/Icon.types'

import type { IHabitSourceLook } from './HabitCard.types'

export const habitCardText = {
  noStreak: 'No streak yet',
}

export const sourceLooks: Partial<Record<THabitSource, IHabitSourceLook>> = {
  FOCUS: { icon: 'timer', note: 'Done when you reach your focus target', tone: 'focus' },
  MEDITATION: { icon: 'flower-2', note: 'Done when you meditate', tone: 'meditation' },
  WORKOUT: { icon: 'dumbbell', note: 'Done when you finish a workout', tone: 'fitness' },
}

export const dayStatusText: Record<THabitDayStatus, string> = {
  DONE: 'done',
  MISSED: 'missed',
  OFF: 'not planned',
  PENDING: 'not done yet',
  SKIPPED: 'skipped',
}

export const dayStatusIcons: Partial<Record<THabitDayStatus, TIconName>> = {
  DONE: 'check',
  MISSED: 'x',
  OFF: 'minus',
  SKIPPED: 'skip-forward',
}
