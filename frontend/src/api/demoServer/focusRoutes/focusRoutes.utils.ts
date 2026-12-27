import type { TSchemas } from '@api/api.types'

import type { IDemoFocusTarget, IDemoState, TDemoFocusSession } from '../demoServer.types'
import {
  compareText,
  isWithin,
  listDays,
  moveDay,
  sumOf,
  toDate,
  toDayOfWeek,
  toProblem,
  toWeekStart,
} from '../demoServer.utils'
import { isActive, readSeconds } from '../timedSessions/timedSessions'
import { decreaseBelow, deloadPercent, increaseFrom, largestDaySeconds } from './focusRoutes.consts'

const sum = (values: ReadonlyArray<number>) => sumOf(values, (value) => value)

export const toFocusSession = (
  { planItems, tasks }: IDemoState,
  session: TDemoFocusSession,
  now: Date,
): TSchemas['FocusSessionResponse'] => ({
  ...session,
  actualSeconds: readSeconds(session, now),
  planItemTitle: planItems.find(({ id }) => id === session.planItemId)?.title ?? null,
  serverTime: now.toISOString(),
  taskTitle: tasks.find(({ id }) => id === session.taskId)?.title ?? null,
})

export const listFocusSessions = ({ focusSessions }: IDemoState, from: string, to: string) =>
  focusSessions
    .filter(({ sessionDate }) => isWithin(sessionDate, from, to))
    .toSorted((first, second) => compareText(second.startedAt, first.startedAt))

export const listWork = (state: IDemoState, from: string, to: string) =>
  listFocusSessions(state, from, to).filter(({ kind, status }) => kind === 'WORK' && status !== 'CANCELLED')

export const syncFocusItem = ({ focusSessions, planItems }: IDemoState, planItemId: null | string) => {
  const item = planItems.find(({ id }) => id === planItemId)
  if (!item) {
    return
  }
  const sessions = focusSessions.filter((session) => session.planItemId === planItemId && session.kind === 'WORK')
  const recorded = sessions.filter(({ status }) => status === 'COMPLETED' || status === 'ENDED_EARLY')
  const actualSeconds = sumOf(recorded, (session) => session.actualSeconds)
  item.actualSeconds = recorded.length > 0 ? actualSeconds : null
  item.status = recorded.length > 0 && actualSeconds >= item.durationSeconds ? 'DONE' : 'PLANNED'
  if (sessions.some(isActive)) {
    item.status = 'RUNNING'
  }
}

export const requirePast = (endedAt: string, now: Date) => {
  if (Date.parse(endedAt) > now.getTime()) {
    throw toProblem(400, 'SESSION_IN_FUTURE', 'A session cannot end in the future.')
  }
}

const roundToSession = (seconds: number, sessionSeconds: number) =>
  Math.min(Math.round(seconds / sessionSeconds) * sessionSeconds, largestDaySeconds)

export const toDeloadDay = (seconds: number, sessionSeconds: number) =>
  Math.min(seconds, roundToSession((seconds * deloadPercent) / 100, sessionSeconds) || sessionSeconds)

export const toDeloadWeek = (days: ReadonlyArray<number>, sessionSeconds: number) =>
  days.map((seconds) => toDeloadDay(seconds, sessionSeconds))

export const findTarget = ({ focusTargets }: IDemoState, day: string) =>
  focusTargets
    .filter(({ effectiveFrom }) => effectiveFrom <= day)
    .toSorted((first, second) => compareText(second.effectiveFrom, first.effectiveFrom))[0]

export const listFocusDays = (
  state: IDemoState,
  now: Date,
  from: string,
  to: string,
): Array<TSchemas['FocusDayStatResponse']> => {
  const { focusDeloadWeeks, planItems, settings } = state
  const work = listWork(state, from, to)
  return listDays(from, to).map((date) => {
    const target = findTarget(state, date)
    const seconds = target
      ? (target.days[toDayOfWeek(date) - 1] ?? 0)
      : sumOf(
          planItems.filter((item) => item.date === date && item.type === 'FOCUS'),
          ({ durationSeconds }) => durationSeconds,
        )
    const isDeload = focusDeloadWeeks.includes(toWeekStart(date, settings.weekStartsOn))
    const sessions = work.filter(({ sessionDate }) => sessionDate === date)
    return {
      actualSeconds: sumOf(sessions, (session) => readSeconds(session, now)),
      completedSessions: sessions.filter(({ status }) => status === 'COMPLETED').length,
      date,
      plannedSeconds: isDeload ? toDeloadDay(seconds, settings.focusWorkSeconds) : seconds,
    }
  })
}

export const toHours = (
  sessions: ReadonlyArray<TDemoFocusSession>,
  now: Date,
): Array<TSchemas['FocusHourStatResponse']> => {
  const hours = Array.from({ length: 24 }, () => 0)
  sessions.forEach((session) => {
    const start = Date.parse(session.startedAt)
    const seconds = readSeconds(session, now)
    const wallSeconds = Math.max(1, (Date.parse(session.endedAt ?? now.toISOString()) - start) / 1000)
    Array.from({ length: Math.ceil(wallSeconds / 60) }, (_, minute) => {
      const hour = new Date(start + minute * 60_000).getHours()
      const share = Math.min(60, wallSeconds - minute * 60) / wallSeconds
      hours[hour] = (hours[hour] ?? 0) + seconds * share
    })
  })
  return hours.map((seconds, hour) => ({ actualSeconds: Math.round(seconds), hour }))
}

export const toDayFields = ([
  mondaySeconds = 0,
  tuesdaySeconds = 0,
  wednesdaySeconds = 0,
  thursdaySeconds = 0,
  fridaySeconds = 0,
  saturdaySeconds = 0,
  sundaySeconds = 0,
]: ReadonlyArray<number>) => ({
  fridaySeconds,
  mondaySeconds,
  saturdaySeconds,
  sundaySeconds,
  thursdaySeconds,
  tuesdaySeconds,
  wednesdaySeconds,
})

export const toDays = (fields: ReturnType<typeof toDayFields>) => [
  fields.mondaySeconds,
  fields.tuesdaySeconds,
  fields.wednesdaySeconds,
  fields.thursdaySeconds,
  fields.fridaySeconds,
  fields.saturdaySeconds,
  fields.sundaySeconds,
]

export const toTarget = (state: IDemoState, day: string): TSchemas['FocusTargetResponse'] => {
  const { focusDeloadWeeks, settings } = state
  const target = findTarget(state, day)
  const isDeload = target !== undefined && focusDeloadWeeks.includes(toWeekStart(day, settings.weekStartsOn))
  const days = isDeload ? toDeloadWeek(target.days, settings.focusWorkSeconds) : (target?.days ?? [])
  return {
    ...toDayFields(days),
    configured: target !== undefined,
    deloadWeek: isDeload,
    effectiveFrom: target?.effectiveFrom ?? null,
    id: target?.id ?? null,
    peakDaySeconds: target?.peakDaySeconds ?? null,
    weeklyTotalSeconds: sum(days),
  }
}

export const saveTarget = (
  { focusTargets }: IDemoState,
  effectiveFrom: string,
  days: Array<number>,
  peakDaySeconds: null | number,
) => {
  const target = focusTargets.find((candidate) => candidate.effectiveFrom === effectiveFrom)
  if (target) {
    Object.assign(target, { days, peakDaySeconds })
    return
  }
  focusTargets.push({ days, effectiveFrom, id: crypto.randomUUID(), peakDaySeconds })
}

const changeDays = (
  days: ReadonlyArray<number>,
  steps: number,
  change: number,
  pick: (days: ReadonlyArray<number>) => number,
) =>
  Array.from({ length: steps }).reduce<ReadonlyArray<number>>((current) => {
    const picked = pick(current)
    return current.map((seconds, index) => (index === picked ? Math.max(0, seconds + change) : seconds))
  }, days)

export const toIncreased = ({ days, peakDaySeconds }: IDemoFocusTarget, sessionSeconds: number) => {
  const total = sum(days)
  const limit = Math.min(largestDaySeconds, peakDaySeconds ?? largestDaySeconds)
  const mostSteps = Math.max(1, Math.floor((total * 0.1) / sessionSeconds))
  const steps = Math.max(1, Math.min(Math.round((total * 0.075) / sessionSeconds), mostSteps))
  return changeDays(days, steps, sessionSeconds, (current) => {
    const free = current.filter((seconds, index) => Boolean(days[index]) && seconds + sessionSeconds <= limit)
    return current.findIndex((seconds, index) => Boolean(days[index]) && seconds === Math.min(...free))
  })
}

export const toDecreased = ({ days }: IDemoFocusTarget, sessionSeconds: number) =>
  changeDays(days, Math.max(1, Math.round((sum(days) * 0.1) / sessionSeconds)), -sessionSeconds, (current) =>
    current.indexOf(Math.max(...current)),
  )

const findSuggestedDays = (state: IDemoState, now: Date, weekStart: string) => {
  const target = findTarget(state, moveDay(weekStart, 6))
  if (!target) {
    return undefined
  }
  const [last, previous] = Array.from({ length: 8 }, (_, index) => moveDay(weekStart, -7 * (index + 1)))
    .filter((week) => !state.focusDeloadWeeks.includes(week))
    .map((week) => {
      const days = listFocusDays(state, now, week, moveDay(week, 6))
      return sumOf(days, ({ actualSeconds }) => actualSeconds) / sumOf(days, ({ plannedSeconds }) => plannedSeconds)
    })
  const sessionSeconds = state.settings.focusWorkSeconds
  if (last !== undefined && Number.isFinite(last) && last >= increaseFrom) {
    return { days: toIncreased(target, sessionSeconds), kind: 'INCREASE' as const, total: sum(target.days) }
  }
  if (last !== undefined && previous !== undefined && last < decreaseBelow && previous < decreaseBelow) {
    return { days: toDecreased(target, sessionSeconds), kind: 'DECREASE' as const, total: sum(target.days) }
  }
  return undefined
}

export const findSuggestion = (
  state: IDemoState,
  now: Date,
  weekStart: string,
): null | TSchemas['FocusProgressionSuggestionResponse'] => {
  const suggested = state.focusDecisions.includes(weekStart) ? undefined : findSuggestedDays(state, now, weekStart)
  if (!suggested || sum(suggested.days) === suggested.total) {
    return null
  }
  return {
    ...toDayFields(suggested.days),
    id: `${weekStart}-${suggested.kind}`,
    kind: suggested.kind,
    weeklyTotalSeconds: sum(suggested.days),
    weekStart,
  }
}

export const findDeloadWeek = (state: IDemoState, weekStart: string): null | TSchemas['FocusDeloadWeekResponse'] => {
  const { focusDeloadWeeks, focusTargets, settings } = state
  const [first] = focusTargets.toSorted((one, other) => compareText(one.effectiveFrom, other.effectiveFrom))
  if (!first) {
    return null
  }
  const planned = focusDeloadWeeks.toSorted(compareText).find((week) => week >= weekStart)
  const firstDeload = moveDay(toWeekStart(first.effectiveFrom, settings.weekStartsOn), 21)
  const weeksBehind = Math.round((toDate(weekStart).getTime() - toDate(firstDeload).getTime()) / 604_800_000)
  const week = planned ?? moveDay(firstDeload, Math.max(0, Math.ceil(weeksBehind / 4)) * 28)
  const days = findTarget(state, moveDay(week, 6))?.days ?? []
  return {
    scheduled: planned !== undefined,
    targetSeconds: sum(toDeloadWeek(days, settings.focusWorkSeconds)),
    weekStart: week,
  }
}
