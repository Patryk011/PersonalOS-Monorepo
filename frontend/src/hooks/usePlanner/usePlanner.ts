import { apiRequest } from '@services/api/apiRequest'

import { useLoad } from '../useLoad/useLoad'
import { useOptimisticSave } from '../useOptimisticSave/useOptimisticSave'
import type { TNewPlanItem, TNewTask, TPlanItem, TPlanItemChange } from './usePlanner.types'
import { loadPlanner } from './usePlanner.utils'

export const usePlanner = (date: string) => {
  const { data, hasFailed, retry, update } = useLoad(() => loadPlanner(date))
  const { save, unsaved } = useOptimisticSave()

  const refresh = () => loadPlanner(date).then((planner) => update(() => planner), retry)

  const addItem = async (item: TNewPlanItem) => {
    await apiRequest('post', '/api/v1/plan-items', item)
    await refresh()
  }

  const addTask = async (task: TNewTask) => {
    await apiRequest('post', '/api/v1/tasks', task)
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

  return { addItem, addTask, changeItem, deleteItem, hasFailed, planner: data, retry, toggleSkipped, unsaved }
}
