import { toHour } from '@utils/toHour/toHour'
import { toMinutes } from '@utils/toMinutes/toMinutes'

import type { TSchemas } from '@api/api.types'
import { getCalendar } from '@api/calendar/calendar.api'
import { getMeditationSessions, getMeditationSummary } from '@api/meditation/meditation.api'

import { eveningStartMinute, timesOfDay } from './useMeditation.consts'
import type {
  IMeditationData,
  IMeditationDay,
  IMeditationEntry,
  IMeditationRecords,
  TMeditationSession,
  TTimeOfDay,
} from './useMeditation.types'

type TPlanItem = TSchemas['PlanItemResponse']

export const loadRecords = async (from: string, to: string): Promise<IMeditationRecords> => {
  const [{ days: calendarDays }, sessions] = await Promise.all([
    getCalendar({ from, to }),
    getMeditationSessions({ from, to }),
  ])
  return { calendarDays, sessions }
}

export const loadMeditation = async (): Promise<IMeditationData> => {
  const overview = await getMeditationSummary()
  const clockOffset = Date.parse(overview.serverTime) - Date.now()
  const { activeSession } = overview
  const alarmSession = activeSession ? ({ ...activeSession, kind: 'MEDITATION' } as const) : null
  return { alarmSession, clockOffset, overview, ...(await loadRecords(overview.weekFrom, overview.weekTo)) }
}

const findTimeOfDay = ({ startTime, title }: Pick<TPlanItem, 'startTime' | 'title'>): TTimeOfDay => {
  if (/evening|night/i.test(title)) {
    return 'EVENING'
  }
  return /morning/i.test(title) || toMinutes(startTime) < eveningStartMinute ? 'MORNING' : 'EVENING'
}

const kindByItemStatus = { DONE: 'actual', PLANNED: 'planned', RUNNING: 'planned', SKIPPED: 'skipped' } as const

const fromPlanItem = (item: TPlanItem): IMeditationEntry => {
  const kind = kindByItemStatus[item.status]
  return {
    actualSeconds: kind === 'actual' ? (item.actualSeconds ?? item.durationSeconds) : 0,
    id: item.id,
    isRunning: false,
    kind,
    note: null,
    planItemId: item.id,
    plannedSeconds: item.durationSeconds,
    startTime: item.startTime,
    timeOfDay: findTimeOfDay(item),
  }
}

const kindBySessionStatus = {
  CANCELLED: 'skipped',
  COMPLETED: 'actual',
  PAUSED: 'planned',
  RUNNING: 'planned',
  SKIPPED: 'skipped',
} as const

const fromSession = (session: TMeditationSession, timeZone?: string): IMeditationEntry => {
  const kind = kindBySessionStatus[session.status]
  return {
    actualSeconds: kind === 'actual' ? session.actualSeconds : 0,
    id: session.id,
    isRunning: kind === 'planned',
    kind,
    note: session.note,
    planItemId: session.planItemId ?? undefined,
    plannedSeconds: session.plannedSeconds,
    startTime: toHour(Date.parse(session.startedAt), timeZone),
    timeOfDay: session.timeOfDay,
  }
}

export const toMeditationDays = (
  { calendarDays, sessions }: IMeditationRecords,
  timeZone?: string,
): ReadonlyArray<IMeditationDay> =>
  calendarDays.map(({ date, items }) => {
    const recorded = sessions
      .filter(({ sessionDate, status }) => sessionDate === date && status !== 'CANCELLED')
      .map((session) => fromSession(session, timeZone))
      .toSorted((first, second) => first.startTime.localeCompare(second.startTime))
    const planned = items.filter(({ type }) => type === 'MEDITATION').map(fromPlanItem)
    return {
      date,
      entries: timesOfDay.flatMap((timeOfDay) => {
        const ofRecorded = recorded.filter((entry) => entry.timeOfDay === timeOfDay)
        const ofPlanned = planned.filter((entry) => entry.timeOfDay === timeOfDay)
        return ofRecorded.length > 0 ? ofRecorded : ofPlanned.slice(0, 1)
      }),
    }
  })

export const findEntry = (entries: IMeditationDay['entries'], timeOfDay: TTimeOfDay) => {
  const ofTime = entries.filter((entry) => entry.timeOfDay === timeOfDay)
  const done = ofTime.filter(({ kind }) => kind === 'actual')
  const first = done.at(0) ?? ofTime.at(0)
  return first && { ...first, actualSeconds: done.reduce((sum, { actualSeconds }) => sum + actualSeconds, 0) }
}

export const findNextTime = (entries: IMeditationDay['entries'], minute: number): TTimeOfDay => {
  const morning = findEntry(entries, 'MORNING')
  const isMorningLeft = !morning || morning.kind === 'planned'
  return minute < eveningStartMinute && isMorningLeft ? 'MORNING' : 'EVENING'
}
