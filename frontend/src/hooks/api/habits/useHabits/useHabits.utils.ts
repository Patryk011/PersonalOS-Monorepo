import type { THabit, THabitDay, THabitMark } from './useHabits.types'

/** What a tap on a day changes it to: a mark, null to clear the mark, or undefined when it cannot change. */
export const toNextMark = ({ source }: THabit, { status }: THabitDay): null | THabitMark | undefined => {
  if (status === 'SKIPPED') {
    return null
  }
  if (status === 'PENDING' || status === 'MISSED') {
    return source === 'MANUAL' ? 'DONE' : 'SKIPPED'
  }
  return status === 'DONE' && source === 'MANUAL' ? 'SKIPPED' : undefined
}

export const changeDay = (habits: ReadonlyArray<THabit>, habitId: string, changed: THabitDay) =>
  habits.map((habit) =>
    habit.id === habitId
      ? { ...habit, days: habit.days.map((day) => (day.date === changed.date ? changed : day)) }
      : habit,
  )
