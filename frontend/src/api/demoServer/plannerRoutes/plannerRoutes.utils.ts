import { toMinutes } from '@utils/toMinutes/toMinutes'
import { toTime } from '@utils/toTime/toTime'

import type { TSchemas } from '@api/api.types'

import type { IDemoState, TDemoPlanItem } from '../demoServer.types'
import { compareText, isWithin, toProblem, toText } from '../demoServer.utils'

const mostPriorities = 3

export const toPlanItem = (item: TDemoPlanItem): TSchemas['PlanItemResponse'] => ({
  ...item,
  endTime: toTime(toMinutes(item.startTime) + Math.floor(item.durationSeconds / 60)),
})

export const listPlanItems = ({ planItems }: IDemoState, from: string, to = from) =>
  planItems
    .filter(({ date }) => isWithin(date, from, to))
    .toSorted((first, second) => compareText(first.date + first.startTime, second.date + second.startTime))
    .map(toPlanItem)

export const findOverlaps = (items: ReadonlyArray<TSchemas['PlanItemResponse']>) => {
  const spans = items
    .filter(({ status }) => status !== 'SKIPPED')
    .map(({ durationSeconds, id, startTime }) => {
      const start = toMinutes(startTime) * 60
      return { end: start + durationSeconds, id, start }
    })
  return spans.flatMap((first, index) =>
    spans
      .slice(index + 1)
      .map((second) => ({
        firstItemId: first.id,
        overlapSeconds: Math.min(first.end, second.end) - second.start,
        secondItemId: second.id,
      }))
      .filter(({ overlapSeconds }) => overlapSeconds > 0),
  )
}

export const toDailyPlan = (state: IDemoState, date: string): TSchemas['DailyPlanResponse'] => {
  const items = listPlanItems(state, date)
  return { date, items, overlaps: findOverlaps(items) }
}

export const removeOpenItems = (state: IDemoState, from: string, to = from) => {
  const kept = state.planItems.filter(
    ({ date, status }) => !isWithin(date, from, to) || status === 'DONE' || status === 'RUNNING',
  )
  const removedCount = state.planItems.length - kept.length
  state.planItems = kept
  return removedCount
}

export const toNewPlanItem = ({
  detail,
  ...item
}: TSchemas['CreatePlanItemRequest'] | TSchemas['ImportPlanItem']): TDemoPlanItem => ({
  actualSeconds: null,
  taskId: null,
  ...item,
  detail: toText(detail),
  id: crypto.randomUUID(),
  status: 'PLANNED',
  title: item.title.trim(),
})

export const listPriorities = ({ tasks }: IDemoState, date: string) =>
  tasks
    .filter(({ priorityDate }) => priorityDate === date)
    .toSorted(
      (first, second) =>
        (first.priorityRank ?? 0) - (second.priorityRank ?? 0) || compareText(first.createdAt, second.createdAt),
    )

export const toPriority = (state: IDemoState, date: string, rank?: null | number, taskId?: string) => {
  const others = listPriorities(state, date).filter(({ id }) => id !== taskId)
  if (others.length >= mostPriorities) {
    throw toProblem(409, 'PRIORITY_LIMIT_REACHED', 'You can choose at most three top priorities per day')
  }
  return { priorityDate: date, priorityRank: Math.min(rank ?? others.length + 1, mostPriorities) }
}

export const addTask = (
  state: IDemoState,
  now: Date,
  { estimatedSeconds, notes, priorityDate, priorityRank, title }: TSchemas['CreateTaskRequest'],
): TSchemas['TaskResponse'] => {
  const task: TSchemas['TaskResponse'] = {
    createdAt: now.toISOString(),
    estimatedSeconds: estimatedSeconds ?? null,
    id: crypto.randomUUID(),
    notes: toText(notes),
    priorityDate: null,
    priorityRank: null,
    status: 'OPEN',
    title: title.trim(),
    ...(priorityDate && toPriority(state, priorityDate, priorityRank)),
  }
  state.tasks.push(task)
  return task
}

export const listTasks = (
  state: IDemoState,
  { priorityDate, status, unscheduledOnly }: Partial<Record<string, string>>,
) => {
  if (priorityDate) {
    return listPriorities(state, priorityDate)
  }
  const planned = new Set(state.planItems.filter((item) => item.status !== 'SKIPPED').map(({ taskId }) => taskId))
  const isUnscheduled = (task: TSchemas['TaskResponse']) =>
    (task.status === 'OPEN' || task.status === 'IN_PROGRESS') && !planned.has(task.id)
  return state.tasks
    .filter((task) => (unscheduledOnly === 'true' ? isUnscheduled(task) : !status || task.status === status))
    .toSorted((first, second) => compareText(second.createdAt, first.createdAt))
}

export const toTemplate = (
  { defaultTemplate, items, name }: TSchemas['SaveDayTemplateRequest'],
  id: string,
): TSchemas['DayTemplateResponse'] => ({
  defaultTemplate: Boolean(defaultTemplate),
  id,
  items: items.toSorted((first, second) => compareText(first.startTime, second.startTime)),
  name: name.trim(),
})
