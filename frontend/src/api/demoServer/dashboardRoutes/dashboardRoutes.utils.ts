import type { TSchemas } from '@api/api.types'

import type { IDemoState } from '../demoServer.types'
import { toDate } from '../demoServer.utils'
import { findNextPayment } from '../financeRoutes/financeRoutes.utils'
import { listFocusDays } from '../focusRoutes/focusRoutes.utils'
import { isActive } from '../timedSessions/timedSessions'

export const toFocusCard = (state: IDemoState, now: Date, day: string): TSchemas['DashboardFocusSummary'] => {
  const [stats] = listFocusDays(state, now, day, day)
  const plannedSeconds = stats?.plannedSeconds ?? 0
  return {
    actualSeconds: stats?.actualSeconds ?? 0,
    completedSessions: stats?.completedSessions ?? 0,
    plannedSeconds,
    plannedSessions: Math.round(plannedSeconds / state.settings.focusWorkSeconds),
  }
}

export const toFinanceCard = (state: IDemoState, day: string): null | TSchemas['DashboardNextPayment'] => {
  const payment = findNextPayment(state, day)
  if (!payment) {
    return null
  }
  const { dueDate, id, plannedAmount, status, title } = payment
  return {
    amount: plannedAmount,
    daysUntilDue: Math.round((toDate(dueDate).getTime() - toDate(day).getTime()) / 86_400_000),
    dueDate,
    id,
    status,
    title,
  }
}

export const findActiveSession = (state: IDemoState, now: Date): null | TSchemas['DashboardActiveSession'] => {
  const { enabledModules } = state.settings
  const focus = enabledModules.includes('FOCUS') ? state.focusSessions.find(isActive) : undefined
  const meditation = enabledModules.includes('MEDITATION') ? state.meditationSessions.find(isActive) : undefined
  const session = focus ?? meditation
  if (!session) {
    return null
  }
  const isWork = focus?.kind === 'WORK'
  const card = toFocusCard(state, now, session.sessionDate)
  const meditationTitle = meditation?.timeOfDay === 'MORNING' ? 'Morning meditation' : 'Evening meditation'
  const focusTitle = state.tasks.find(({ id }) => id === focus?.taskId)?.title ?? null
  const focusKind = isWork ? 'FOCUS_WORK' : 'FOCUS_BREAK'
  return {
    id: session.id,
    kind: focus ? focusKind : 'MEDITATION',
    pausedAt: session.pausedAt,
    pausedSeconds: session.pausedSeconds,
    plannedSeconds: session.plannedSeconds,
    plannedSessionsToday: isWork && card.plannedSessions > 0 ? card.plannedSessions : null,
    serverTime: now.toISOString(),
    sessionNumber: isWork ? card.completedSessions + 1 : null,
    startedAt: session.startedAt,
    status: session.pausedAt ? 'PAUSED' : 'RUNNING',
    taskId: focus?.taskId ?? null,
    taskTitle: focus ? focusTitle : meditationTitle,
  }
}
