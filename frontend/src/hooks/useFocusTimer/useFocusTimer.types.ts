import type { TSchemas } from '@services/api/api.types'

export type TFocusSession = TSchemas['FocusSessionResponse']

export type TTimerStage = 'break' | 'complete' | 'paused' | 'ready' | 'running'

export interface IFocusData {
  clockOffset: number
  overview: Pick<TSchemas['FocusOverviewResponse'], 'activeSession' | 'todayCompletedSessions' | 'todayPlannedSessions'>
}

export interface IFinishedSession {
  number: number
  session: Pick<TFocusSession, 'actualSeconds' | 'plannedSeconds' | 'status'>
}

export interface ITimerInput extends IFocusData {
  finished?: IFinishedSession
  now: number
  workSeconds: number
}

export interface IFocusTimer {
  elapsedSeconds: number
  endsAt: number
  isEndedEarly: boolean
  pausedAt: null | string
  plannedCount: number
  plannedSeconds: number
  remainingSeconds: number
  sessionNumber: number
  stage: TTimerStage
}
