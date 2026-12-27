import type { TSchemas } from '@api/api.types'

import type { IDemoState, TDemoRoutes } from '../demoServer.types'
import { applyChanges, findById, isWithin, listDays, removeById } from '../demoServer.utils'
import { listPayments } from '../financeRoutes/financeRoutes.utils'
import {
  addTask,
  listPlanItems,
  listTasks,
  removeOpenItems,
  toDailyPlan,
  toNewPlanItem,
  toPlanItem,
  toPriority,
  toTemplate,
} from './plannerRoutes.utils'

const clearDefault = ({ dayTemplates }: IDemoState, isReplaced?: boolean) => {
  if (isReplaced) {
    dayTemplates.forEach((template) => Object.assign(template, { defaultTemplate: false }))
  }
}

export const plannerRoutes: TDemoRoutes = {
  'DELETE /plan-items/:id': ({ ids: [id], state }) => removeById(state.planItems, id),
  'GET /calendar': ({ params: { from = '', to = '' }, state }): TSchemas['CalendarResponse'] => {
    const items = listPlanItems(state, from, to)
    const payments = state.settings.enabledModules.includes('FINANCE')
      ? listPayments(state, from.slice(0, 7), to.slice(0, 7)).filter(({ dueDate }) => isWithin(dueDate, from, to))
      : []
    return {
      days: listDays(from, to).map((day) => ({
        date: day,
        items: items.filter(({ date }) => date === day),
        payments: payments.filter(({ dueDate }) => dueDate === day),
      })),
      from,
      to,
    }
  },
  'GET /day-templates': ({ state }) => state.dayTemplates,
  'GET /plan-items': ({ params, state, today }) => toDailyPlan(state, params.date ?? today),
  'GET /tasks': ({ params, state }) => listTasks(state, params),
  'PATCH /plan-items/:id': ({ ids: [id], state }, body: TSchemas['UpdatePlanItemRequest']) =>
    toPlanItem(applyChanges(findById(state.planItems, id), body)),
  'PATCH /tasks/:id': (
    { ids: [id], state },
    { clearPriority, priorityDate, priorityRank, ...changes }: TSchemas['UpdateTaskRequest'],
  ) => {
    const task = findById(state.tasks, id)
    if (clearPriority) {
      Object.assign(task, { priorityDate: null, priorityRank: null })
    }
    if (!clearPriority && priorityDate) {
      Object.assign(task, toPriority(state, priorityDate, priorityRank, id))
    }
    return applyChanges(task, changes)
  },
  'POST /day-templates': ({ state }, body: TSchemas['SaveDayTemplateRequest']) => {
    clearDefault(state, body.defaultTemplate)
    const template = toTemplate(body, crypto.randomUUID())
    state.dayTemplates.push(template)
    return template
  },
  'POST /day-templates/:id/apply': (
    { ids: [id], state },
    { date, replaceExisting }: TSchemas['ApplyDayTemplateRequest'],
  ) => {
    const { items } = findById(state.dayTemplates, id)
    if (replaceExisting) {
      removeOpenItems(state, date)
    }
    state.planItems.push(...items.map((item) => toNewPlanItem({ ...item, date })))
    return toDailyPlan(state, date)
  },
  'POST /plan-items': ({ state }, body: TSchemas['CreatePlanItemRequest']) => {
    const item = toNewPlanItem(body)
    state.planItems.push(item)
    return toPlanItem(item)
  },
  'POST /plan-items/import': (
    { state },
    { from, items, replaceExisting, to }: TSchemas['ImportPlanItemsRequest'],
  ): TSchemas['ImportPlanItemsResponse'] => {
    const replacedCount = replaceExisting ? removeOpenItems(state, from, to) : 0
    state.planItems.push(...items.map(toNewPlanItem))
    return { createdCount: items.length, replacedCount }
  },
  'POST /tasks': ({ now, state }, body: TSchemas['CreateTaskRequest']) => addTask(state, now, body),
  'PUT /day-templates/:id': ({ ids: [id], state }, body: TSchemas['SaveDayTemplateRequest']) => {
    const template = findById(state.dayTemplates, id)
    clearDefault(state, body.defaultTemplate)
    return Object.assign(template, toTemplate(body, template.id))
  },
}
