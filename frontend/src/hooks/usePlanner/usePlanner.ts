import { apiRequest } from '@services/api/apiRequest'

import { useLoad } from '../useLoad/useLoad'
import { useOptimisticSave } from '../useOptimisticSave/useOptimisticSave'
import { defaultItemSeconds } from './usePlanner.consts'
import type { TNewPlanImport, TNewPlanItem, TNewTask, TPlanItem, TPlanItemChange, TTask } from './usePlanner.types'
import { loadPlanner } from './usePlanner.utils'

export const usePlanner = (date: string) => {
  const { data, hasFailed, retry, update } = useLoad(() => loadPlanner(date))
  const { save, unsaved } = useOptimisticSave()

  const refresh = () => loadPlanner(date).then((planner) => update(() => planner), retry)

  const addItem = async (item: TNewPlanItem) => {
    await apiRequest('post', '/api/v1/plan-items', item)
    await refresh()
  }

  const addItems = async (
    items: ReadonlyArray<Omit<TNewPlanItem, 'date'>>,
    onSaved: (left: ReadonlyArray<Omit<TNewPlanItem, 'date'>>) => void,
  ) => {
    try {
      // TODO: send one request when the API can save many items at once.
      for (const [index, item] of items.entries()) {
        await apiRequest('post', '/api/v1/plan-items', { ...item, date })
        onSaved(items.slice(index + 1))
      }
    } finally {
      await refresh()
    }
  }

  const addTask = async (task: TNewTask) => {
    await apiRequest('post', '/api/v1/tasks', task)
    await refresh()
  }

  const applyTemplate = async (templateId: string, isReplacing: boolean) => {
    await apiRequest('post', '/api/v1/day-templates/{id}/apply', { date, replaceExisting: isReplacing }, templateId)
    await refresh()
  }

  const changeItem = async (itemId: string, change: TPlanItemChange) => {
    await apiRequest('patch', '/api/v1/plan-items/{id}', change, itemId)
    await refresh()
  }

  const deleteItem = async (itemId: string) => {
    await apiRequest('delete', '/api/v1/plan-items/{id}', undefined, itemId)
    await refresh()
  }

  const importItems = async (plan: TNewPlanImport) => {
    const result = await apiRequest('post', '/api/v1/plan-items/import', plan)
    await refresh()
    return result
  }

  const scheduleTask = (task: TTask, startTime: string) => {
    const { estimatedSeconds, id: taskId, title } = task
    const durationSeconds = estimatedSeconds ?? defaultItemSeconds
    return save({
      request: () => addItem({ date, durationSeconds, startTime, taskId, title, type: 'TASK' }),
      show: () => update((planner) => ({ ...planner, tasks: planner.tasks.filter(({ id }) => id !== taskId) })),
      undo: () => update((planner) => ({ ...planner, tasks: [task, ...planner.tasks] })),
    })
  }

  const show = (changed: TPlanItem) =>
    update((planner) => ({
      ...planner,
      items: planner.items.map((item) => (item.id === changed.id ? changed : item)),
    }))

  const toggleSkipped = (item: TPlanItem) => {
    const status = item.status === 'SKIPPED' ? 'PLANNED' : 'SKIPPED'
    return save({
      request: () => changeItem(item.id, { status }),
      show: () => show({ ...item, status }),
      undo: () => show(item),
    })
  }

  return {
    addItem,
    addItems,
    addTask,
    applyTemplate,
    changeItem,
    deleteItem,
    hasFailed,
    importItems,
    planner: data,
    retry,
    scheduleTask,
    toggleSkipped,
    unsaved,
  }
}
