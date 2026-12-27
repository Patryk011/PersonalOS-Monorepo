import { toTime } from '@utils/toTime/toTime'

import type { TSchemas } from '@api/api.types'

import type { TDemoRoutes } from '../demoServer.types'
import { toFitnessDay } from '../fitnessRoutes/fitnessRoutes.utils'
import { toMeditationDay } from '../meditationRoutes/meditationRoutes.utils'
import { listPlanItems, listPriorities } from '../plannerRoutes/plannerRoutes.utils'
import { findActiveSession, toFinanceCard, toFocusCard } from './dashboardRoutes.utils'

const mostUpcoming = 3

export const dashboardRoutes: TDemoRoutes = {
  'GET /dashboard': ({ now, params, state, today }): TSchemas['DashboardResponse'] => {
    const { dayEndTime, dayStartTime, enabledModules, timezone } = state.settings
    const date = params.date ?? today
    const time = date === today ? toTime(now.getHours() * 60 + now.getMinutes()) : '00:00'
    const items = listPlanItems(state, date)
    const isEnabled = (module: TSchemas['AppModule']) => enabledModules.includes(module)
    const activeSession = findActiveSession(state, now)
    const focus = isEnabled('FOCUS') ? toFocusCard(state, now, date) : null
    const meditation = isEnabled('MEDITATION') ? toMeditationDay(state, now, date) : null
    const fitness = isEnabled('FITNESS') ? toFitnessDay(state, date) : null
    const nextPayment = isEnabled('FINANCE') ? toFinanceCard(state, date) : null
    const priorities = listPriorities(state, date)
    return {
      activeSession,
      date,
      dayEndTime,
      dayStartTime,
      emptyState:
        !activeSession &&
        items.length === 0 &&
        priorities.length === 0 &&
        !focus?.plannedSeconds &&
        !focus?.actualSeconds &&
        !meditation?.plannedSeconds &&
        !meditation?.actualSeconds &&
        !fitness?.workoutTitle &&
        !fitness?.recoveryDay &&
        !nextPayment,
      enabledModules,
      fitness,
      focus,
      meditation,
      nextPayment,
      priorities: priorities.map(({ id, status, title }) => ({ id, status, title })),
      serverTime: now.toISOString(),
      timeline: items.map(
        ({ actualSeconds, detail, durationSeconds, endTime, id, startTime, status, title, type }) => ({
          actualSeconds,
          detail,
          endTime,
          id,
          plannedSeconds: durationSeconds,
          startTime,
          status,
          title,
          type,
        }),
      ),
      timezone,
      upcoming: items
        .filter(({ startTime, status }) => status === 'PLANNED' && startTime >= time)
        .slice(0, mostUpcoming)
        .map(({ durationSeconds, id, startTime, title, type }) => ({ durationSeconds, id, startTime, title, type })),
    }
  },
}
