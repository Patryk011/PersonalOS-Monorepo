import type { TSchemas } from '@services/api/api.types'

export type TFocusSession = TSchemas['FocusSessionResponse']

export type TTimerStage = 'break' | 'complete' | 'paused' | 'ready' | 'running'

export interface IFocusData {
  clockOffset: number
  overview: Pick<TSchemas['FocusOverviewResponse'], 'activeSession' | 'todayCompletedSessions' | 'todayPlannedSessions'>
  planItems: ReadonlyArray<TSchemas['PlanItemResponse']>
  tasks: ReadonlyArray<TSchemas['TaskResponse']>
}

export interface IFocusLink {
  endMinute?: number
  id: string
  isChosenFirst: boolean
  planItemId?: string
  startTime?: string
  taskId?: string
  title: string
}

export interface IFocusTask {
  isDone: boolean
  linkId: string
  stage: 'next' | 'running' | 'worked'
  title?: string
}

export interface ITaskInput extends Pick<IFocusData, 'overview' | 'planItems'> {
  finished?: IFinishedSession
  nextLink?: IFocusLink
}

export interface IFinishedSession {
  isTaskDone: boolean
  number: number
  session: TFocusSession
}

export interface ITimerInput extends Pick<IFocusData, 'clockOffset' | 'overview'> {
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
