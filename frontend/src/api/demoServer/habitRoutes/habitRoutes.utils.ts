import type { TSchemas } from '@api/api.types'

import type { IDemoHabit, IDemoRequest, IDemoState } from '../demoServer.types'
import { compareText, listDays, toDayOfWeek } from '../demoServer.utils'
import { listFocusDays } from '../focusRoutes/focusRoutes.utils'

const findDays = ({ schedules }: IDemoHabit, date: string) =>
  schedules
    .filter(({ effectiveFrom }) => effectiveFrom <= date)
    .toSorted((first, second) => compareText(second.effectiveFrom, first.effectiveFrom))[0]?.days ?? []

export const isScheduled = (habit: IDemoHabit, date: string) => findDays(habit, date).includes(toDayOfWeek(date))

const findDoneDays = (state: IDemoState, now: Date, { source, startDate }: IDemoHabit, today: string) => {
  const completed = {
    FOCUS: () =>
      listFocusDays(state, now, startDate, today)
        .filter((day) => day.completedSessions > 0 && day.actualSeconds >= day.plannedSeconds)
        .map(({ date }) => date),
    MANUAL: () => [],
    MEDITATION: () =>
      state.meditationSessions.filter(({ status }) => status === 'COMPLETED').map(({ sessionDate }) => sessionDate),
    WORKOUT: () => state.workouts.filter(({ endedAt }) => endedAt !== null).map(({ date }) => date),
  }
  return new Set<string>(completed[source]())
}

const toStatus = (
  habit: IDemoHabit,
  doneDays: ReadonlySet<string>,
  date: string,
  today: string,
): TSchemas['HabitDayStatus'] => {
  if (!isScheduled(habit, date)) {
    return 'OFF'
  }
  return (doneDays.has(date) ? 'DONE' : habit.marks[date]) ?? (date < today ? 'MISSED' : 'PENDING')
}

export const toHabit = (
  { now, state, today }: IDemoRequest,
  habit: IDemoHabit,
  from: string,
  to: string,
): TSchemas['HabitResponse'] => {
  const { id, name, source, startDate } = habit
  const doneDays = findDoneDays(state, now, habit, today)
  const readStatus = (date: string) => toStatus(habit, doneDays, date, today)
  let currentStreak = 0
  let bestStreak = 0
  listDays(startDate, today).forEach((date) => {
    const status = readStatus(date)
    if (status === 'DONE') {
      currentStreak += 1
      bestStreak = Math.max(bestStreak, currentStreak)
    }
    if (status === 'MISSED') {
      currentStreak = 0
    }
  })
  return {
    bestStreak,
    currentStreak,
    days: listDays(from, to).map((date) => ({ date, status: readStatus(date) })),
    id,
    name,
    scheduledDays: findDays(habit, today),
    source,
    startDate,
  }
}
