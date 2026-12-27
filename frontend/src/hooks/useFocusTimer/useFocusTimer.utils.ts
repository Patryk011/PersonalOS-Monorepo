import { addDays } from '@utils/addDays/addDays'
import { countElapsed } from '@utils/countElapsed/countElapsed'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'
import { toMinutes } from '@utils/toMinutes/toMinutes'

import { apiRequest } from '@services/api/apiRequest'

import type { IAlarm } from '@providers/AlarmProvider/AlarmProvider.types'

import { chosenFirstTypes, historyWeeks, linkableTypes, mostRecent, noLinkId } from './useFocusTimer.consts'
import type {
  IFocusData,
  IFocusLink,
  IFocusProgress,
  IFocusTask,
  IFocusTimer,
  IProgressInput,
  ITaskInput,
  ITimerInput,
  TFocusSession,
} from './useFocusTimer.types'

export const loadFocus = async (): Promise<IFocusData> => {
  const overview = await apiRequest('get', '/api/v1/focus/summary')
  const clockOffset = Date.parse(overview.serverTime) - Date.now()
  const historyStart = addDays(new Date(`${overview.weekFrom}T00:00`), -7 * (historyWeeks - 1))
  const [days, { items: planItems }, sessions, tasks] = await Promise.all([
    apiRequest('get', '/api/v1/focus/daily-stats', { from: toIsoDay(historyStart), to: overview.weekTo }),
    apiRequest('get', '/api/v1/plan-items', { date: overview.date }),
    apiRequest('get', '/api/v1/focus/sessions', { from: overview.date, to: overview.date }),
    apiRequest('get', '/api/v1/tasks', { unscheduledOnly: true }),
  ])
  return { clockOffset, days, overview, planItems, sessions, tasks }
}

export const toLinks = ({ planItems, tasks }: Pick<IFocusData, 'planItems' | 'tasks'>): Array<IFocusLink> => [
  ...planItems
    .filter(({ status, type }) => linkableTypes.includes(type) && (status === 'PLANNED' || status === 'RUNNING'))
    .map(({ durationSeconds, id, startTime, taskId, title, type }) => ({
      endMinute: toMinutes(startTime) + durationSeconds / 60,
      id,
      isChosenFirst: chosenFirstTypes.includes(type),
      planItemId: id,
      startTime,
      taskId: taskId ?? undefined,
      title,
    })),
  ...tasks
    .filter(({ status }) => status === 'OPEN' || status === 'IN_PROGRESS')
    .map(({ id, title }) => ({ id, isChosenFirst: false, taskId: id, title })),
]

export const findNextLink = (links: ReadonlyArray<IFocusLink>, minute: number, chosenId?: string) => {
  if (chosenId === noLinkId) {
    return
  }
  return (
    links.find(({ id }) => id === chosenId) ??
    links.find(({ endMinute = 0, isChosenFirst }) => isChosenFirst && endMinute > minute)
  )
}

const findTitle = ({ planItemId, taskTitle }: TFocusSession, planItems: IFocusData['planItems']) =>
  taskTitle ?? planItems.find(({ id }) => id === planItemId)?.title

const findSessionLink = (links: ReadonlyArray<IFocusLink>, { planItemId, taskId }: TFocusSession) =>
  links.find((link) => (planItemId ? link.planItemId === planItemId : !link.planItemId && link.taskId === taskId))

export const toLinkChange = (link?: IFocusLink) => ({
  clearPlanItem: !link?.planItemId,
  clearTask: !link?.taskId,
  planItemId: link?.planItemId,
  taskId: link?.taskId,
})

export const toTask = ({ finished, links, nextLink, overview, planItems }: ITaskInput): IFocusTask => {
  const session = finished?.session ?? overview.activeSession
  if (session?.kind !== 'WORK') {
    return { isDone: false, linkId: nextLink?.id ?? noLinkId, stage: 'next', title: nextLink?.title }
  }

  return {
    isDone: finished?.isTaskDone ?? false,
    linkId: findSessionLink(links, session)?.id ?? noLinkId,
    stage: finished ? 'worked' : 'running',
    title: findTitle(session, planItems),
  }
}

const findStage = ({ kind, status }: Pick<TFocusSession, 'kind' | 'status'>) => {
  if (kind === 'BREAK') {
    return 'break'
  }
  return status === 'PAUSED' ? 'paused' : 'running'
}

export const toAlarm = ({
  clockOffset,
  overview,
}: Pick<ITimerInput, 'clockOffset' | 'overview'>): IAlarm | undefined => {
  const session = overview.activeSession
  if (!session || session.pausedAt) {
    return
  }
  const { kind, pausedSeconds, plannedSeconds, startedAt } = session
  return { endsAt: Date.parse(startedAt) + (pausedSeconds + plannedSeconds) * 1000 - clockOffset, kind }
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

  const { kind, pausedAt, plannedSeconds } = activeSession
  const elapsedSeconds = countElapsed(activeSession, serverNow)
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

export const toProgress = ({
  days,
  overview,
  planItems,
  sessions,
  timer,
  workSeconds,
}: IProgressInput): IFocusProgress => {
  const { activeSession, todayCompletedSessions, todayPlannedSessions } = overview
  const worked = sessions.filter(({ kind }) => kind === 'WORK').toReversed()
  const running = worked.find(({ id }) => id === activeSession?.id)
  const liveSeconds = activeSession && running ? timer.elapsedSeconds - activeSession.actualSeconds : 0
  const todayActualSeconds = overview.todayActualSeconds + liveSeconds
  const startedCount = todayCompletedSessions + (running ? 1 : 0)

  const startedSlots = worked.map(({ actualSeconds, endedAt, id, plannedSeconds, startedAt, status }, index) => ({
    actualSeconds: id === running?.id ? timer.elapsedSeconds : actualSeconds,
    endsAt: endedAt ? Date.parse(endedAt) : timer.endsAt,
    id,
    number:
      status === 'ENDED_EARLY'
        ? undefined
        : worked.slice(0, index).filter((earlier) => earlier.status === 'COMPLETED').length + 1,
    plannedSeconds,
    startsAt: Date.parse(startedAt),
  }))

  const plannedSlots = Array.from({ length: Math.max(todayPlannedSessions - startedCount, 0) }, (_, index) => ({
    actualSeconds: 0,
    id: `planned-${index}`,
    number: startedCount + index + 1,
    plannedSeconds: workSeconds,
  }))

  return {
    days: days.map((day) => (day.date === overview.date ? { ...day, actualSeconds: todayActualSeconds } : day)),
    recent: overview.recentSessions
      .filter(({ kind }) => kind === 'WORK')
      .slice(0, mostRecent)
      .map((session) => ({
        actualSeconds: session.id === running?.id ? timer.elapsedSeconds : session.actualSeconds,
        date: session.sessionDate,
        id: session.id,
        startsAt: Date.parse(session.startedAt),
        status: session.status,
        title: findTitle(session, planItems),
      })),
    slots: [...startedSlots, ...plannedSlots],
    today: overview.date,
    todayActualSeconds,
    todayPlannedSeconds: overview.todayPlannedSeconds,
    weekActualSeconds: overview.weekActualSeconds + liveSeconds,
    weekPlannedSeconds: overview.weekPlannedSeconds,
  }
}
