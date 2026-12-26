import { apiRequest } from '@services/api/apiRequest'
import { CApiError } from '@services/api/CApiError'

import type { IFocusData, IFocusTimer, ITimerInput, TFocusSession } from './useFocusTimer.types'

export const loadFocus = async (): Promise<IFocusData> => {
  const overview = await apiRequest('get', '/api/v1/focus/summary')
  return { clockOffset: Date.parse(overview.serverTime) - Date.now(), overview }
}

export const ignoreConflict = (error: unknown) => {
  if (error instanceof CApiError && error.status === 409) {
    return
  }
  throw error
}

const findStage = ({ kind, status }: Pick<TFocusSession, 'kind' | 'status'>) => {
  if (kind === 'BREAK') {
    return 'break'
  }
  return status === 'PAUSED' ? 'paused' : 'running'
}

export const toTimer = ({ clockOffset, finished, now, overview, workSeconds }: ITimerInput): IFocusTimer => {
  const { activeSession, todayCompletedSessions, todayPlannedSessions } = overview
  const serverNow = now + clockOffset
  const timer = { isEndedEarly: false, pausedAt: null, plannedCount: todayPlannedSessions }

  if (finished) {
    const { actualSeconds, plannedSeconds, status } = finished.session
    return {
      ...timer,
      elapsedSeconds: actualSeconds,
      endsAt: serverNow,
      isEndedEarly: status === 'ENDED_EARLY',
      plannedSeconds,
      remainingSeconds: 0,
      sessionNumber: finished.number,
      stage: 'complete',
    }
  }

  if (!activeSession) {
    return {
      ...timer,
      elapsedSeconds: 0,
      endsAt: serverNow + workSeconds * 1000,
      plannedSeconds: workSeconds,
      remainingSeconds: workSeconds,
      sessionNumber: todayCompletedSessions + 1,
      stage: 'ready',
    }
  }

  const { kind, pausedAt, pausedSeconds, plannedSeconds, startedAt } = activeSession
  const countedUntil = pausedAt ? Date.parse(pausedAt) : serverNow
  const passed = Math.floor((countedUntil - Date.parse(startedAt)) / 1000) - pausedSeconds
  const elapsedSeconds = Math.min(Math.max(passed, 0), plannedSeconds)
  const remainingSeconds = plannedSeconds - elapsedSeconds

  return {
    ...timer,
    elapsedSeconds,
    endsAt: serverNow + remainingSeconds * 1000,
    pausedAt,
    plannedSeconds,
    remainingSeconds,
    sessionNumber: kind === 'BREAK' ? todayCompletedSessions : todayCompletedSessions + 1,
    stage: findStage(activeSession),
  }
}
