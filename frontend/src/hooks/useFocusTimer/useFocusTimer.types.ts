import type { TSchemas } from '@services/api/api.types'

export type TFocusSession = TSchemas['FocusSessionResponse']

export type TTimerStage = 'break' | 'complete' | 'paused' | 'ready' | 'running'

export interface IFocusData {
  clockOffset: number
  days: ReadonlyArray<TSchemas['FocusDayStatResponse']>
  overview: TSchemas['FocusOverviewResponse']
  planItems: ReadonlyArray<TSchemas['PlanItemResponse']>
  sessions: ReadonlyArray<TFocusSession>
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

export interface ITaskInput extends Pick<IFocusData, 'planItems'> {
  finished?: IFinishedSession
  links: ReadonlyArray<IFocusLink>
  nextLink?: IFocusLink
  overview: Pick<IFocusData['overview'], 'activeSession'>
}

export interface IFinishedSession {
  isTaskDone: boolean
  number: number
  session: TFocusSession
}

export interface ITimerInput extends Pick<IFocusData, 'clockOffset'> {
  finished?: IFinishedSession
  now: number
  overview: Pick<IFocusData['overview'], 'activeSession' | 'todayCompletedSessions' | 'todayPlannedSessions'>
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

export interface IProgressInput extends Pick<IFocusData, 'days' | 'planItems' | 'sessions'> {
  overview: Omit<IFocusData['overview'], 'serverTime' | 'weekDays'>
  timer: Pick<IFocusTimer, 'elapsedSeconds' | 'endsAt'>
  workSeconds: number
}

export interface IFocusSlot {
  actualSeconds: number
  endsAt?: number
  id: string
  number?: number
  plannedSeconds: number
  startsAt?: number
}

export interface IRecentSession extends Pick<TFocusSession, 'actualSeconds' | 'id' | 'status'> {
  date: string
  startsAt: number
  title?: string
}

export interface IFocusProgress {
  days: IFocusData['days']
  recent: ReadonlyArray<IRecentSession>
  slots: ReadonlyArray<IFocusSlot>
  today: string
  todayActualSeconds: number
  todayPlannedSeconds: number
  weekActualSeconds: number
  weekPlannedSeconds: number
}
