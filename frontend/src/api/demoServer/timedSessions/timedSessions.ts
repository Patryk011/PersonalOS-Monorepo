import type { IDemoRequest } from '../demoServer.types'
import { toProblem } from '../demoServer.utils'
import type { ITimedSession } from './timedSessions.types'

const countSeconds = (from: string, to: string) => Math.max(0, Math.floor((Date.parse(to) - Date.parse(from)) / 1000))

export const isActive = ({ status }: Pick<ITimedSession, 'status'>) => status === 'RUNNING' || status === 'PAUSED'

export const readSeconds = (session: ITimedSession, now: Date) =>
  isActive(session)
    ? Math.max(0, countSeconds(session.startedAt, session.pausedAt ?? now.toISOString()) - session.pausedSeconds)
    : session.actualSeconds

export const requireActive = (session: ITimedSession) => {
  if (!isActive(session)) {
    throw toProblem(409, 'INVALID_SESSION_STATE', 'This session is already finished.')
  }
}

export const requireNoneActive = (sessions: ReadonlyArray<ITimedSession>) => {
  if (sessions.some(isActive)) {
    throw toProblem(409, 'ACTIVE_SESSION_EXISTS', 'A session is already running. Finish it before starting another.')
  }
}

export const pause = (session: ITimedSession, { now }: IDemoRequest) => {
  requireActive(session)
  session.pausedAt ??= now.toISOString()
  session.status = 'PAUSED'
}

export const resume = (session: ITimedSession, { now }: IDemoRequest) => {
  requireActive(session)
  session.pausedSeconds += session.pausedAt ? countSeconds(session.pausedAt, now.toISOString()) : 0
  session.pausedAt = null
  session.status = 'RUNNING'
}
