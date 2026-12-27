import type { TSchemas } from '@api/api.types'

import type { IAlarmSession } from '../useAlarm/useAlarm.types'
import type { timesOfDay } from './useMeditation.consts'

export type TTimeOfDay = (typeof timesOfDay)[number]

export type TMeditationSession = TSchemas['MeditationSessionResponse']

export interface IMeditationRecords {
  calendarDays: ReadonlyArray<Pick<TSchemas['CalendarDayResponse'], 'date' | 'items'>>
  sessions: ReadonlyArray<TMeditationSession>
}

export interface IMeditationData extends IMeditationRecords {
  alarmSession: IAlarmSession | null
  clockOffset: number
  overview: TSchemas['MeditationOverviewResponse']
}

export interface IMeditationEntry {
  actualSeconds: number
  id: string
  isRunning: boolean
  kind: 'actual' | 'planned' | 'skipped'
  note: null | string
  planItemId?: string
  plannedSeconds: number
  startTime: string
  timeOfDay: TTimeOfDay
}

export interface IMeditationDay {
  date: string
  entries: ReadonlyArray<IMeditationEntry>
}

export interface IMeditationTimer {
  isPaused: boolean
  remainingSeconds: number
  timeOfDay: TTimeOfDay
}
