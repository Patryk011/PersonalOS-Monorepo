import type { TSchemas } from '@api/api.types'

import type { IDemoRequest, TDemoMeditationSession, TDemoRoutes } from '../demoServer.types'
import { addSeconds, applyChanges, findById, listDays, moveDay, sumOf, toWeekStart } from '../demoServer.utils'
import { isActive, pause, readSeconds, requireActive, requireNoneActive, resume } from '../timedSessions/timedSessions'
import { listMeditation, syncMeditationItem, toMeditationDay, toMeditationSession } from './meditationRoutes.utils'

const respond = ({ now, state }: IDemoRequest, session: TDemoMeditationSession) => {
  syncMeditationItem(state, session.planItemId)
  return toMeditationSession(session, now)
}

const findSession = ({ ids, state }: IDemoRequest) => findById(state.meditationSessions, ids[0])

export const meditationRoutes: TDemoRoutes = {
  'GET /meditation/sessions': ({ now, params: { from, to }, state, today }) =>
    listMeditation(state, from ?? moveDay(to ?? today, -30), to ?? today).map((session) =>
      toMeditationSession(session, now),
    ),
  'GET /meditation/summary': ({ now, params, state, today }): TSchemas['MeditationOverviewResponse'] => {
    const date = params.date ?? today
    const weekFrom = toWeekStart(date, state.settings.weekStartsOn)
    const weekTo = moveDay(weekFrom, 6)
    const completed = state.meditationSessions.filter(({ status }) => status === 'COMPLETED')
    const completedInWeek = listMeditation(state, weekFrom, weekTo).filter(({ status }) => status === 'COMPLETED')
    const active = state.meditationSessions.find(isActive)
    return {
      activeSession: active ? toMeditationSession(active, now) : null,
      allTimeSeconds: sumOf(completed, ({ actualSeconds }) => actualSeconds),
      allTimeSessions: completed.length,
      date,
      serverTime: now.toISOString(),
      today: toMeditationDay(state, now, date),
      weekActualSeconds: sumOf(completedInWeek, ({ actualSeconds }) => actualSeconds),
      weekCompletedSessions: completedInWeek.length,
      weekDays: listDays(weekFrom, weekTo).map((day) => {
        const { evening, morning } = toMeditationDay(state, now, day)
        return { date: day, evening, morning }
      }),
      weekFrom,
      weekTo,
    }
  },
  'PATCH /meditation/sessions/:id': (request, { actualSeconds, note }: TSchemas['UpdateMeditationSessionRequest']) => {
    const session = findSession(request)
    applyChanges(session, { note })
    if (typeof actualSeconds === 'number' && session.status === 'COMPLETED') {
      Object.assign(session, { actualSeconds, endedAt: addSeconds(session.startedAt, actualSeconds) })
    }
    return respond(request, session)
  },
  'POST /meditation/sessions': (
    request,
    { planItemId, plannedSeconds, timeOfDay }: TSchemas['StartMeditationSessionRequest'],
  ) => {
    const { now, state, today } = request
    requireNoneActive(state.meditationSessions)
    const session: TDemoMeditationSession = {
      actualSeconds: 0,
      endedAt: null,
      id: crypto.randomUUID(),
      note: null,
      pausedAt: null,
      pausedSeconds: 0,
      planItemId: planItemId ?? null,
      plannedSeconds: plannedSeconds ?? state.settings.meditationDurationSeconds,
      sessionDate: today,
      startedAt: now.toISOString(),
      status: 'RUNNING',
      timeOfDay,
    }
    state.meditationSessions.push(session)
    return respond(request, session)
  },
  'POST /meditation/sessions/:id/cancel': (request) => {
    const session = findSession(request)
    requireActive(session)
    Object.assign(session, {
      actualSeconds: 0,
      endedAt: request.now.toISOString(),
      pausedAt: null,
      status: 'CANCELLED',
    })
    return respond(request, session)
  },
  'POST /meditation/sessions/:id/finish': (
    request,
    { actualSeconds, note }: TSchemas['FinishMeditationSessionRequest'],
  ) => {
    const session = findSession(request)
    requireActive(session)
    const seconds = actualSeconds ?? readSeconds(session, request.now)
    resume(session, request)
    applyChanges(session, {
      actualSeconds: seconds,
      endedAt: request.now.toISOString(),
      note,
      status: 'COMPLETED',
    })
    return respond(request, session)
  },
  'POST /meditation/sessions/:id/pause': (request) => {
    const session = findSession(request)
    pause(session, request)
    return respond(request, session)
  },
  'POST /meditation/sessions/:id/resume': (request) => {
    const session = findSession(request)
    resume(session, request)
    return respond(request, session)
  },
}
