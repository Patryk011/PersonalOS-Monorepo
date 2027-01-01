import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import type { IDemoState } from '../demoServer.types'
import { moveDay, toWeekStart } from '../demoServer.utils'
import { focusTargetDays, historyWeeks, sampleProfile, weekendItems, workdayItems } from './sampleData.consts'
import {
  createExercises,
  createFinance,
  createFocusSessions,
  createHabits,
  createMeditationSessions,
  createPlanItems,
  createTasks,
  createWeeklyPlan,
  createWeeklyReviews,
  createWorkouts,
  linkSessions,
  skipMissed,
} from './sampleData.utils'

/** A made-up person's last months, always up to the present moment. */
export const createSampleData = (now: Date): IDemoState => {
  const today = toIsoDay(now)
  const weekStart = toWeekStart(today, 'MONDAY')
  const planStart = moveDay(weekStart, -7 * (historyWeeks + 2))
  const planItems = createPlanItems(now, today)
  const tasks = createTasks(now, today)
  const exercises = createExercises()
  const focusSessions = createFocusSessions(now, weekStart, planItems, tasks.slice(0, 3))
  const meditationSessions = createMeditationSessions(now, today, planItems)
  const workouts = createWorkouts(now, weekStart, planItems, exercises)
  linkSessions(planItems, [...focusSessions, ...meditationSessions, ...workouts])
  skipMissed(planItems)
  return {
    ...createFinance(today),
    dayTemplates: [
      { defaultTemplate: true, id: crypto.randomUUID(), items: workdayItems, name: 'Typical workday' },
      { defaultTemplate: false, id: crypto.randomUUID(), items: weekendItems, name: 'Weekend' },
    ],
    exercises,
    fitnessDeloadWeeks: {},
    focusDecisions: [],
    focusDeloadWeeks: [],
    focusSessions,
    focusTargets: [
      { days: focusTargetDays, effectiveFrom: planStart, id: crypto.randomUUID(), peakDaySeconds: 18_000 },
    ],
    habits: createHabits(today, moveDay(weekStart, -7 * historyWeeks)),
    meditationSessions,
    planItems,
    profile: {
      ...sampleProfile,
      createdAt: new Date(`${planStart}T08:00`).toISOString(),
      id: crypto.randomUUID(),
      onboardingCompleted: true,
    },
    scheduleOverrides: [],
    settings: {
      currency: 'PLN',
      dayEndTime: '22:30',
      dayStartTime: '06:45',
      enabledModules: ['FOCUS', 'MEDITATION', 'FITNESS', 'FINANCE'],
      focusBreakSeconds: 300,
      focusWorkSeconds: 3000,
      meditationDurationSeconds: 900,
      notifications: {
        breakEnds: true,
        focusSessionEnds: true,
        meditationTime: true,
        paymentDue: true,
        weeklyReviewReady: true,
      },
      theme: 'SYSTEM',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      weekStartsOn: 'MONDAY',
    },
    tasks,
    weeklyPlans: [{ days: createWeeklyPlan(exercises), effectiveFrom: planStart }],
    weeklyReviews: createWeeklyReviews(weekStart),
    workouts,
  }
}
