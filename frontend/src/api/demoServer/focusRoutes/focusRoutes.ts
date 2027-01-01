import type { TSchemas } from '@api/api.types'

import type { IDemoRequest, TDemoFocusSession, TDemoRoutes } from '../demoServer.types'
import {
  addSeconds,
  applyChanges,
  findById,
  moveDay,
  removeById,
  sumOf,
  toInstant,
  toProblem,
  toText,
  toWeekStart,
} from '../demoServer.utils'
import { isActive, pause, readSeconds, requireActive, requireNoneActive, resume } from '../timedSessions/timedSessions'
import { recentSessions } from './focusRoutes.consts'
import {
  findDeloadWeek,
  findSuggestion,
  listFocusDays,
  listFocusSessions,
  listWork,
  requirePast,
  saveTarget,
  syncFocusItem,
  toDays,
  toFocusSession,
  toHours,
  toTarget,
} from './focusRoutes.utils'

const toWorkStatus = (actualSeconds: number, plannedSeconds: number) =>
  actualSeconds >= plannedSeconds ? 'COMPLETED' : 'ENDED_EARLY'

const respond = ({ now, state }: IDemoRequest, session: TDemoFocusSession) => {
  syncFocusItem(state, session.planItemId)
  return toFocusSession(state, session, now)
}

const findCurrentWeek = ({ state, today }: IDemoRequest) => toWeekStart(today, state.settings.weekStartsOn)

const requireSuggestion = (request: IDemoRequest) => {
  const suggestion = findSuggestion(request.state, request.now, findCurrentWeek(request))
  if (!suggestion || suggestion.id !== request.ids[0]) {
    throw toProblem(404, 'PROGRESSION_SUGGESTION_NOT_FOUND', 'This suggestion is no longer available.')
  }
  return suggestion
}

export const focusRoutes: TDemoRoutes = {
  'DELETE /focus/sessions/:id': ({ ids: [id], state }) => {
    const { planItemId } = findById(state.focusSessions, id)
    removeById(state.focusSessions, id)
    syncFocusItem(state, planItemId)
  },
  'GET /focus/daily-stats': ({ now, params: { from, to }, state, today }) =>
    listFocusDays(state, now, from ?? moveDay(to ?? today, -83), to ?? today),
  'GET /focus/hourly-stats': ({ now, params: { from, to }, state, today }) =>
    toHours(listWork(state, from ?? moveDay(to ?? today, -83), to ?? today), now),
  'GET /focus/progression': (request): TSchemas['FocusProgressionResponse'] => {
    const { now, state } = request
    const weekStart = findCurrentWeek(request)
    const lastWeek = listFocusDays(state, now, moveDay(weekStart, -7), moveDay(weekStart, -1))
    return {
      deloadWeek: findDeloadWeek(state, weekStart),
      lastWeek: {
        actualSeconds: sumOf(lastWeek, ({ actualSeconds }) => actualSeconds),
        targetSeconds: sumOf(lastWeek, ({ plannedSeconds }) => plannedSeconds),
      },
      suggestion: findSuggestion(state, now, weekStart),
    }
  },
  'GET /focus/sessions': ({ now, params: { from, to }, state, today }) =>
    listFocusSessions(state, from ?? moveDay(to ?? today, -13), to ?? today).map((session) =>
      toFocusSession(state, session, now),
    ),
  'GET /focus/summary': ({ now, params, state, today }): TSchemas['FocusOverviewResponse'] => {
    const date = params.date ?? today
    const weekFrom = toWeekStart(date, state.settings.weekStartsOn)
    const weekTo = moveDay(weekFrom, 6)
    const weekDays = listFocusDays(state, now, weekFrom, weekTo)
    const work = listWork(state, weekFrom, weekTo)
    const active = state.focusSessions.find(isActive)
    const {
      actualSeconds = 0,
      completedSessions = 0,
      plannedSeconds = 0,
    } = weekDays.find((day) => day.date === date) ?? {}
    return {
      activeSession: active ? toFocusSession(state, active, now) : null,
      date,
      recentSessions: work.slice(0, recentSessions).map((session) => toFocusSession(state, session, now)),
      serverTime: now.toISOString(),
      todayActualSeconds: actualSeconds,
      todayCompletedSessions: completedSessions,
      todayPlannedSeconds: plannedSeconds,
      todayPlannedSessions: Math.round(plannedSeconds / state.settings.focusWorkSeconds),
      todayRemainingSeconds: Math.max(0, plannedSeconds - actualSeconds),
      weekActualSeconds: sumOf(weekDays, (day) => day.actualSeconds),
      weekCompletedSessions: sumOf(weekDays, (day) => day.completedSessions),
      weekDays,
      weekFrom,
      weekPlannedSeconds: sumOf(weekDays, (day) => day.plannedSeconds),
      weekTo,
      weekTotalSessions: work.length,
    }
  },
  'GET /focus/targets': ({ params, state, today }) => toTarget(state, params.date ?? today),
  'PATCH /focus/sessions/:id': (
    request,
    {
      actualSeconds,
      clearPlanItem,
      clearTask,
      note,
      planItemId,
      startTime,
      taskId,
    }: TSchemas['UpdateFocusSessionRequest'],
  ) => {
    const { ids, now, state } = request
    const session = findById(state.focusSessions, ids[0])
    const previousItemId = session.planItemId
    applyChanges(session, { note, planItemId, taskId })
    Object.assign(session, clearPlanItem && { planItemId: null }, clearTask && { taskId: null })
    if (!isActive(session)) {
      const startedAt = startTime ? toInstant(session.sessionDate, startTime) : session.startedAt
      const seconds = actualSeconds ?? session.actualSeconds
      const endedAt = addSeconds(startedAt, seconds)
      requirePast(endedAt, now)
      Object.assign(session, {
        actualSeconds: seconds,
        endedAt,
        startedAt,
        status: toWorkStatus(seconds, session.plannedSeconds),
      })
    }
    syncFocusItem(state, previousItemId)
    return respond(request, session)
  },
  'POST /focus/progression/suggestions/:id/accept': (request) => {
    const { state, today } = request
    const suggestion = requireSuggestion(request)
    const peakDaySeconds = state.focusTargets.at(-1)?.peakDaySeconds ?? null
    state.focusTargets = state.focusTargets.filter(({ effectiveFrom }) => effectiveFrom <= suggestion.weekStart)
    saveTarget(state, suggestion.weekStart, toDays(suggestion), peakDaySeconds)
    state.focusDecisions.push(suggestion.weekStart)
    return toTarget(state, today)
  },
  'POST /focus/progression/suggestions/:id/dismiss': (request) => {
    request.state.focusDecisions.push(requireSuggestion(request).weekStart)
  },
  'POST /focus/sessions': (
    request,
    { kind, planItemId, plannedSeconds, taskId }: TSchemas['StartFocusSessionRequest'],
  ) => {
    const { now, state, today } = request
    requireNoneActive(state.focusSessions)
    const { focusBreakSeconds, focusWorkSeconds } = state.settings
    const session: TDemoFocusSession = {
      actualSeconds: 0,
      endedAt: null,
      id: crypto.randomUUID(),
      kind: kind ?? 'WORK',
      note: null,
      pausedAt: null,
      pausedSeconds: 0,
      planItemId: planItemId ?? null,
      plannedSeconds: plannedSeconds ?? (kind === 'BREAK' ? focusBreakSeconds : focusWorkSeconds),
      sessionDate: today,
      startedAt: now.toISOString(),
      status: 'RUNNING',
      taskId: taskId ?? null,
    }
    state.focusSessions.push(session)
    return respond(request, session)
  },
  'POST /focus/sessions/:id/cancel': (request) => {
    const { ids, now, state } = request
    const session = findById(state.focusSessions, ids[0])
    requireActive(session)
    removeById(state.focusSessions, ids[0])
    return respond(request, { ...session, actualSeconds: 0, endedAt: now.toISOString(), status: 'CANCELLED' })
  },
  'POST /focus/sessions/:id/finish': (request, { actualSeconds, note }: TSchemas['FinishFocusSessionRequest']) => {
    const { ids, now, state } = request
    const session = findById(state.focusSessions, ids[0])
    requireActive(session)
    const seconds = actualSeconds ?? readSeconds(session, now)
    resume(session, request)
    applyChanges(session, {
      actualSeconds: seconds,
      endedAt: now.toISOString(),
      note,
      status: toWorkStatus(seconds, session.plannedSeconds),
    })
    return respond(request, session)
  },
  'POST /focus/sessions/:id/pause': (request) => {
    const session = findById(request.state.focusSessions, request.ids[0])
    pause(session, request)
    return respond(request, session)
  },
  'POST /focus/sessions/:id/resume': (request) => {
    const session = findById(request.state.focusSessions, request.ids[0])
    resume(session, request)
    return respond(request, session)
  },
  'POST /focus/sessions/manual': (
    request,
    {
      actualSeconds,
      date,
      note,
      planItemId,
      plannedSeconds,
      startTime,
      taskId,
    }: TSchemas['LogManualFocusSessionRequest'],
  ) => {
    const startedAt = toInstant(date, startTime)
    const endedAt = addSeconds(startedAt, actualSeconds)
    requirePast(endedAt, request.now)
    const session: TDemoFocusSession = {
      actualSeconds,
      endedAt,
      id: crypto.randomUUID(),
      kind: 'WORK',
      note: toText(note),
      pausedAt: null,
      pausedSeconds: 0,
      planItemId: planItemId ?? null,
      plannedSeconds,
      sessionDate: date,
      startedAt,
      status: toWorkStatus(actualSeconds, plannedSeconds),
      taskId: taskId ?? null,
    }
    request.state.focusSessions.push(session)
    return respond(request, session)
  },
  'PUT /focus/progression/deload-week': (request, body: TSchemas['ScheduleFocusDeloadWeekRequest']) => {
    const { state } = request
    const currentWeek = findCurrentWeek(request)
    const weekStart = toWeekStart(body.weekStart, state.settings.weekStartsOn)
    state.focusDeloadWeeks = [...state.focusDeloadWeeks.filter((week) => week < currentWeek), weekStart]
    return findDeloadWeek(state, currentWeek)
  },
  'PUT /focus/targets': (
    { state, today },
    { effectiveFrom, peakDaySeconds, ...days }: TSchemas['FocusTargetRequest'],
  ) => {
    saveTarget(state, effectiveFrom ?? today, toDays(days), peakDaySeconds ?? null)
    return toTarget(state, effectiveFrom ?? today)
  },
}
