import type { TSchemas } from '@api/api.types'

import type { IDemoState, TDemoMeditationSession, TDemoPlanItem } from '../demoServer.types'
import { compareText, isWithin, sumOf } from '../demoServer.utils'
import { isActive, readSeconds } from '../timedSessions/timedSessions'

const eveningFrom = '15:00'

export const toMeditationSession = (
  session: TDemoMeditationSession,
  now: Date,
): TSchemas['MeditationSessionResponse'] => ({
  ...session,
  actualSeconds: readSeconds(session, now),
  serverTime: now.toISOString(),
})

export const listMeditation = ({ meditationSessions }: IDemoState, from: string, to: string) =>
  meditationSessions
    .filter(({ sessionDate }) => isWithin(sessionDate, from, to))
    .toSorted((first, second) => compareText(second.startedAt, first.startedAt))

export const syncMeditationItem = ({ meditationSessions, planItems }: IDemoState, planItemId: null | string) => {
  const item = planItems.find(({ id }) => id === planItemId)
  if (!item) {
    return
  }
  const sessions = meditationSessions.filter((session) => session.planItemId === planItemId)
  const completed = sessions.filter(({ status }) => status === 'COMPLETED')
  item.actualSeconds = completed.length > 0 ? sumOf(completed, ({ actualSeconds }) => actualSeconds) : null
  item.status = completed.length > 0 ? 'DONE' : 'PLANNED'
  if (sessions.some(isActive)) {
    item.status = 'RUNNING'
  }
}

const toTimeOfDay = ({ startTime, title }: TDemoPlanItem) => {
  if (/evening|night/i.test(title)) {
    return 'EVENING'
  }
  return /morning/i.test(title) || startTime < eveningFrom ? 'MORNING' : 'EVENING'
}

const toSlot = (
  sessions: ReadonlyArray<TDemoMeditationSession>,
  item: TDemoPlanItem | undefined,
  now: Date,
): TSchemas['DashboardMeditationSlot'] => {
  const plannedTime = item?.startTime ?? null
  const completed = sessions.filter(({ status }) => status === 'COMPLETED')
  if (completed.length > 0) {
    return { actualSeconds: sumOf(completed, ({ actualSeconds }) => actualSeconds), plannedTime, status: 'DONE' }
  }
  const active = sessions.find(isActive)
  if (active) {
    return { actualSeconds: readSeconds(active, now), plannedTime, status: 'RUNNING' }
  }
  if (item?.status === 'SKIPPED' || sessions.some(({ status }) => status === 'SKIPPED')) {
    return { actualSeconds: null, plannedTime, status: 'SKIPPED' }
  }
  return { actualSeconds: null, plannedTime, status: item ? 'PLANNED' : 'NOT_PLANNED' }
}

export const toMeditationDay = (
  { meditationSessions, planItems }: IDemoState,
  now: Date,
  day: string,
): TSchemas['DashboardMeditationSummary'] => {
  const sessions = meditationSessions.filter(({ sessionDate }) => sessionDate === day)
  const items = planItems
    .filter(({ date, type }) => date === day && type === 'MEDITATION')
    .toSorted((first, second) => compareText(first.startTime, second.startTime))
  const morning = items.find((item) => toTimeOfDay(item) === 'MORNING')
  const evening = items.find((item) => toTimeOfDay(item) === 'EVENING')
  const readSlot = (timeOfDay: 'EVENING' | 'MORNING', item?: TDemoPlanItem) =>
    toSlot(
      sessions.filter((session) => session.timeOfDay === timeOfDay),
      item,
      now,
    )
  return {
    actualSeconds: sumOf(sessions, (session) => readSeconds(session, now)),
    evening: readSlot('EVENING', evening),
    morning: readSlot('MORNING', morning),
    plannedSeconds: (morning?.durationSeconds ?? 0) + (evening?.durationSeconds ?? 0),
  }
}
