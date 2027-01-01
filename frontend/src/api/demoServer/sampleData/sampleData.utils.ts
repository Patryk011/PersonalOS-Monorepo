import type { TSchemas } from '@api/api.types'

import type {
  IDemoHabit,
  IDemoState,
  IDemoTransaction,
  IDemoWorkout,
  TDemoFocusSession,
  TDemoMeditationSession,
  TDemoPlanItem,
} from '../demoServer.types'
import {
  addSeconds,
  isWithin,
  listDays,
  moveDay,
  moveMonth,
  toDayOfWeek,
  toInstant,
  toWeekStart,
} from '../demoServer.utils'
import { listMonths, toDueDate, toNewPayment } from '../financeRoutes/financeRoutes.utils'
import { toNewPlanItem } from '../plannerRoutes/plannerRoutes.utils'
import {
  focusCounts,
  habitGaps,
  historyWeeks,
  planDays,
  sampleBills,
  sampleBudgets,
  sampleExercises,
  sampleGoals,
  sampleHabits,
  sampleReview,
  sampleSalary,
  sampleSpending,
  sampleTasks,
  sampleWorkouts,
  setsPerExercise,
  weekendItems,
  workdayFocusStarts,
  workdayItems,
  workoutTime,
} from './sampleData.consts'

const focusSeconds = 3000

const meditationSeconds = 900

const workoutSeconds = 3600

const toId = () => crypto.randomUUID()

const isWorkday = (day: string) => toDayOfWeek(day) < 6

const findWorkoutPlan = (day: string) => sampleWorkouts.find(({ dayOfWeek }) => dayOfWeek === toDayOfWeek(day))

const listDayItems = (day: string) => {
  const workout = findWorkoutPlan(day)
  return [
    ...(isWorkday(day) ? workdayItems : weekendItems),
    ...(workout
      ? [{ durationSeconds: workoutSeconds, startTime: workoutTime, title: workout.title, type: 'WORKOUT' as const }]
      : []),
  ]
}

export const createPlanItems = (now: Date, today: string): Array<TDemoPlanItem> =>
  listDays(moveDay(today, -planDays.behind), moveDay(today, planDays.ahead)).flatMap((date) =>
    listDayItems(date).map((item) => {
      const isOver = new Date(addSeconds(toInstant(date, item.startTime), item.durationSeconds)) <= now
      return { ...toNewPlanItem({ ...item, date }), status: isOver ? 'DONE' : 'PLANNED' }
    }),
  )

/** Gives a planned block the time that was recorded for it. */
export const linkSessions = (
  planItems: ReadonlyArray<TDemoPlanItem>,
  sessions: ReadonlyArray<{ actualSeconds?: number; durationSeconds?: number; planItemId: null | string }>,
) => {
  const recorded = new Map<null | string, number>()
  sessions.forEach(({ actualSeconds, durationSeconds, planItemId }) => {
    recorded.set(planItemId, (recorded.get(planItemId) ?? 0) + (actualSeconds ?? durationSeconds ?? 0))
  })
  planItems.forEach((item) => Object.assign(item, { actualSeconds: recorded.get(item.id) ?? null }))
}

const toFinished = (day: string, startTime: string, seconds: number, now: Date) => {
  const startedAt = toInstant(day, startTime)
  const endedAt = addSeconds(startedAt, seconds)
  return new Date(endedAt) <= now ? { endedAt, startedAt } : undefined
}

export const createFocusSessions = (
  now: Date,
  weekStart: string,
  planItems: ReadonlyArray<TDemoPlanItem>,
  tasks: ReadonlyArray<TSchemas['TaskResponse']>,
): Array<TDemoFocusSession> =>
  listDays(moveDay(weekStart, -7 * historyWeeks), moveDay(weekStart, 6)).flatMap((day, dayIndex) => {
    const blocks = planItems.filter(({ date, type }) => date === day && type === 'FOCUS')
    const count = isWorkday(day) ? focusCounts[dayIndex % focusCounts.length] : Number(toDayOfWeek(day) === 6)
    return workdayFocusStarts.slice(0, count).flatMap((startTime, index): Array<TDemoFocusSession> => {
      const isShort = (dayIndex + index) % 9 === 0
      const actualSeconds = isShort ? 1680 : focusSeconds
      const finished = toFinished(day, startTime, actualSeconds, now)
      if (!finished) {
        return []
      }
      return [
        {
          ...finished,
          actualSeconds,
          id: toId(),
          kind: 'WORK',
          note: isShort ? 'Interrupted by a call' : null,
          pausedAt: null,
          pausedSeconds: 0,
          planItemId: blocks.findLast((block) => block.startTime <= startTime)?.id ?? null,
          plannedSeconds: focusSeconds,
          sessionDate: day,
          status: isShort ? 'ENDED_EARLY' : 'COMPLETED',
          taskId: tasks[Math.floor(dayIndex / 4) % tasks.length]?.id ?? null,
        },
      ]
    })
  })

export const createMeditationSessions = (
  now: Date,
  today: string,
  planItems: ReadonlyArray<TDemoPlanItem>,
): Array<TDemoMeditationSession> =>
  listDays(moveDay(today, -56), today).flatMap((day, dayIndex) => {
    const isMissed = { EVENING: dayIndex % 3 === 1, MORNING: dayIndex % 8 === 5 }
    return (['MORNING', 'EVENING'] as const).flatMap((timeOfDay): Array<TDemoMeditationSession> => {
      const morningTime = isWorkday(day) ? '07:15' : '08:30'
      const startTime = timeOfDay === 'MORNING' ? morningTime : '21:30'
      const actualSeconds = dayIndex % 5 === 0 ? 600 : meditationSeconds
      const finished = toFinished(day, startTime, actualSeconds, now)
      if (!finished || (isMissed[timeOfDay] && day !== today)) {
        return []
      }
      return [
        {
          ...finished,
          actualSeconds,
          id: toId(),
          note: dayIndex % 11 === 0 ? 'Calm and steady' : null,
          pausedAt: null,
          pausedSeconds: 0,
          planItemId: planItems.find((item) => item.date === day && item.startTime === startTime)?.id ?? null,
          plannedSeconds: meditationSeconds,
          sessionDate: day,
          status: 'COMPLETED',
          timeOfDay,
        },
      ]
    })
  })

export const skipMissed = (planItems: ReadonlyArray<TDemoPlanItem>) =>
  planItems
    .filter(
      ({ actualSeconds, status, type }) =>
        (type === 'FOCUS' || type === 'MEDITATION') && status === 'DONE' && actualSeconds === null,
    )
    .forEach((item) => Object.assign(item, { status: 'SKIPPED' }))

export const createExercises = (): Array<TSchemas['ExerciseResponse']> =>
  sampleExercises.map(({ name, startKg }) => ({ bodyweight: startKg === null, id: toId(), name }))

const toLoad = (name: string, week: number) => {
  const { reps = 8, startKg = null, stepKg = 0 } = sampleExercises.find((exercise) => exercise.name === name) ?? {}
  return { reps, weightKg: startKg === null ? null : startKg + Math.floor(week / 2) * stepKg }
}

export const createWeeklyPlan = (
  exercises: ReadonlyArray<TSchemas['ExerciseResponse']>,
): Array<TSchemas['WeeklyPlanDayDto']> =>
  Array.from({ length: 7 }, (_, index) => {
    const workout = sampleWorkouts.find(({ dayOfWeek }) => dayOfWeek === index + 1)
    return {
      dayOfWeek: index + 1,
      exercises: (workout?.exercises ?? []).map((name) => ({
        ...toLoad(name, historyWeeks),
        bodyweight: toLoad(name, 0).weightKg === null,
        exerciseId: exercises.find((exercise) => exercise.name === name)?.id ?? null,
        exerciseName: name,
        sets: setsPerExercise,
      })),
      kind: 'STRENGTH',
      plannedTime: workout ? workoutTime : null,
      recoveryDay: !workout,
      workoutTitle: workout?.title ?? null,
    }
  })

export const createWorkouts = (
  now: Date,
  weekStart: string,
  planItems: ReadonlyArray<TDemoPlanItem>,
  exercises: ReadonlyArray<TSchemas['ExerciseResponse']>,
): Array<IDemoWorkout> =>
  listDays(moveDay(weekStart, -7 * historyWeeks), moveDay(weekStart, 6)).flatMap((day, dayIndex) => {
    const workout = findWorkoutPlan(day)
    const durationSeconds = 3000 + (dayIndex % 4) * 300
    const finished = toFinished(day, workoutTime, durationSeconds, now)
    if (!workout || !finished) {
      return []
    }
    return [
      {
        ...finished,
        date: day,
        distanceMeters: null,
        durationSeconds,
        id: toId(),
        kind: 'STRENGTH',
        note: null,
        planItemId: planItems.find(({ date, type }) => date === day && type === 'WORKOUT')?.id ?? null,
        sets: workout.exercises.flatMap((name) => {
          const { reps, weightKg } = toLoad(name, Math.floor(dayIndex / 7))
          return Array.from({ length: setsPerExercise }, (_, index) => ({
            bodyweight: weightKg === null,
            clientId: null,
            completed: true,
            exerciseId: exercises.find((exercise) => exercise.name === name)?.id ?? null,
            exerciseName: name,
            id: toId(),
            reps: index === setsPerExercise - 1 ? reps - 1 : reps,
            setNumber: index + 1,
            weightKg,
          }))
        }),
        status: 'COMPLETED',
        title: workout.title,
      },
    ]
  })

export const createTasks = (now: Date, today: string): Array<TSchemas['TaskResponse']> => {
  const { focus, open } = sampleTasks
  return [...focus, ...open].map((title, index) => {
    const isPriority = index < focus.length
    return {
      createdAt: addSeconds(now.toISOString(), -3600 * (index + 1)),
      estimatedSeconds: isPriority ? focusSeconds * 2 : null,
      id: toId(),
      notes: null,
      priorityDate: isPriority ? today : null,
      priorityRank: isPriority ? index + 1 : null,
      status: 'OPEN',
      title,
    }
  })
}

type TSampleFinance = Pick<
  IDemoState,
  | 'budgets'
  | 'categories'
  | 'contributions'
  | 'incomeSources'
  | 'payments'
  | 'recurringExpenses'
  | 'savingsGoals'
  | 'transactions'
>

export const createFinance = (today: string): TSampleFinance => {
  const currentMonth = today.slice(0, 7)
  const firstMonth = moveMonth(currentMonth, -12)
  const months = listMonths(firstMonth, currentMonth)
  const createdOn = `${firstMonth}-01`
  const categories = Object.keys(sampleBudgets).map((name) => ({ id: toId(), name }))
  const findCategory = (name: null | string) => categories.find((category) => category.name === name)?.id ?? null
  const incomeSources = [
    {
      active: true,
      createdOn,
      dayOfMonth: sampleSalary.dayOfMonth,
      expectedAmountMinor: sampleSalary.amountMinor,
      id: toId(),
      name: sampleSalary.name,
      note: null,
    },
  ]
  const recurringExpenses = sampleBills.map(({ amountMinor, category, dayOfMonth, name }) => ({
    active: true,
    categoryId: findCategory(category),
    createdOn,
    dayOfMonth,
    expectedAmountMinor: amountMinor,
    id: toId(),
    name,
  }))
  const savingsGoals = sampleGoals.map((goal, index) => ({
    ...goal,
    id: toId(),
    targetDate: index === 0 ? null : `${moveMonth(currentMonth, 9)}-01`,
  }))
  const recurring: Array<IDemoTransaction> = []
  const payments = months
    .flatMap((month) => [...incomeSources, ...recurringExpenses].map((source) => toNewPayment(source, month)))
    .map((payment) => {
      if (payment.dueDate > today) {
        return payment
      }
      const id = toId()
      recurring.push({
        amountMinor: payment.plannedAmountMinor,
        categoryId: payment.categoryId,
        date: payment.dueDate,
        id,
        note: null,
        recurring: true,
        title: payment.title,
        type: payment.sourceType,
      })
      return { ...payment, confirmedTransactionId: id, status: 'CONFIRMED' as const }
    })
  const spending = months.flatMap((month, monthIndex) =>
    sampleSpending.map(({ amountMinor, category, dayOfMonth, title }, index): IDemoTransaction => ({
      amountMinor: Math.round((amountMinor * (85 + ((monthIndex * 7 + index * 11) % 31))) / 1000) * 10,
      categoryId: findCategory(category),
      date: toDueDate(month, dayOfMonth),
      id: toId(),
      note: null,
      recurring: false,
      title,
      type: 'EXPENSE',
    })),
  )
  const freelance = months
    .filter((_, index) => index % 3 === 0)
    .map((month, index): IDemoTransaction => ({
      amountMinor: 90_000 + index * 20_000,
      categoryId: null,
      date: `${month}-11`,
      id: toId(),
      note: null,
      recurring: false,
      title: 'Freelance project',
      type: 'INCOME',
    }))
  return {
    budgets: categories.map(({ id, name }) => ({
      categoryId: id,
      effectiveFromMonth: firstMonth,
      limitMinor: sampleBudgets[name as keyof typeof sampleBudgets],
    })),
    categories,
    contributions: savingsGoals.flatMap(({ id, monthlyPlanMinor }) =>
      months
        .map((month) => ({
          amountMinor: monthlyPlanMinor,
          confirmed: true,
          date: `${month}-02`,
          goalId: id,
          id: toId(),
          note: null,
        }))
        .filter(({ date }) => date <= today),
    ),
    incomeSources,
    payments,
    recurringExpenses,
    savingsGoals,
    transactions: [...recurring, ...spending, ...freelance]
      .filter(({ date }) => isWithin(date, createdOn, today))
      .toSorted((first, second) => Number(first.date > second.date) - Number(first.date < second.date)),
  }
}

export const createWeeklyReviews = (weekStart: string): IDemoState['weeklyReviews'] =>
  [2, 3, 4].map((weeksAgo) => {
    const reviewed = toWeekStart(moveDay(weekStart, -7 * weeksAgo), 'MONDAY')
    return {
      ...sampleReview,
      completedAt: toInstant(moveDay(reviewed, 6), '18:00'),
      id: toId(),
      weekStart: reviewed,
    }
  })

export const createHabits = (today: string, startDate: string): Array<IDemoHabit> => {
  const missed = new Set(habitGaps.missed.map((count) => moveDay(today, -count)))
  const skipped = new Set(habitGaps.skipped.map((count) => moveDay(today, -count)))
  const marks = listDays(startDate, moveDay(today, -1))
    .filter((date) => !missed.has(date))
    .map((date) => [date, skipped.has(date) ? 'SKIPPED' : 'DONE'])
  return sampleHabits.map(({ days, name, source }) => ({
    id: toId(),
    marks: source === 'MANUAL' ? Object.fromEntries(marks) : {},
    name,
    schedules: [{ days, effectiveFrom: startDate }],
    source,
    startDate,
  }))
}
