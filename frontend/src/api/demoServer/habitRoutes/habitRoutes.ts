import type { TSchemas } from '@api/api.types'

import type { IDemoHabit, IDemoRequest, TDemoRoutes } from '../demoServer.types'
import { findById, removeById, toProblem } from '../demoServer.utils'
import { isScheduled, toHabit } from './habitRoutes.utils'

const findDay = ({ ids, state, today }: IDemoRequest) => {
  const habit = findById(state.habits, ids[0])
  const date = ids[1] ?? ''
  if (date > today || !isScheduled(habit, date)) {
    throw toProblem(400, 'HABIT_DAY_NOT_ALLOWED', 'This day cannot be marked.')
  }
  return { date, habit }
}

export const habitRoutes: TDemoRoutes = {
  'DELETE /habits/:id': ({ ids, state }) => removeById(state.habits, ids[0]),
  'DELETE /habits/:id/days/:date': (request) => {
    const { date, habit } = findDay(request)
    delete habit.marks[date]
    return toHabit(request, habit, date, date)
  },
  'GET /habits': (request) => {
    const { params, state, today } = request
    return state.habits.map((habit) => toHabit(request, habit, params.from ?? today, params.to ?? today))
  },
  'POST /habits': (request, { name, scheduledDays, source }: TSchemas['SaveHabitRequest']) => {
    const { state, today } = request
    const habit: IDemoHabit = {
      id: crypto.randomUUID(),
      marks: {},
      name: name.trim(),
      schedules: [{ days: scheduledDays, effectiveFrom: today }],
      source,
      startDate: today,
    }
    state.habits.push(habit)
    return toHabit(request, habit, today, today)
  },
  'PUT /habits/:id': (request, { name, scheduledDays, source }: TSchemas['SaveHabitRequest']) => {
    const { ids, state, today } = request
    const habit = findById(state.habits, ids[0])
    Object.assign(habit, {
      name: name.trim(),
      schedules: [
        ...habit.schedules.filter(({ effectiveFrom }) => effectiveFrom !== today),
        { days: scheduledDays, effectiveFrom: today },
      ],
      source,
    })
    return toHabit(request, habit, today, today)
  },
  'PUT /habits/:id/days/:date': (request, { status }: TSchemas['SetHabitDayRequest']) => {
    const { date, habit } = findDay(request)
    if (status === 'DONE' && habit.source !== 'MANUAL') {
      throw toProblem(400, 'HABIT_DAY_NOT_ALLOWED', 'This habit counts itself.')
    }
    habit.marks[date] = status
    return toHabit(request, habit, date, date)
  },
}
