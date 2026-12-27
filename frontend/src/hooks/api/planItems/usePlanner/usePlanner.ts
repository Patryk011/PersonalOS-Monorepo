import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { applyDayTemplate } from '@api/dayTemplates/dayTemplates.api'
import { createPlanItem, deletePlanItem, importPlanItems, updatePlanItem } from '@api/planItems/planItems.api'
import { createTask } from '@api/tasks/tasks.api'

import { useOptimisticSave } from '@hooks/useOptimisticSave/useOptimisticSave'

import { defaultItemSeconds } from './usePlanner.consts'
import type { INewPlanItems, IPlanner, TPlanItem, TTask } from './usePlanner.types'
import { loadPlanner } from './usePlanner.utils'

export const usePlanner = (date: string) => {
  const queryClient = useQueryClient()
  const queryKey = ['planner', date]
  const {
    data: planner,
    isLoadingError: hasFailed,
    refetch: retry,
  } = useQuery({ queryFn: () => loadPlanner(date), queryKey })
  const { save, unsaved } = useOptimisticSave()

  const { mutateAsync: addItem } = useMutation({ mutationFn: createPlanItem })
  const { mutateAsync: addItems } = useMutation({
    mutationFn: async ({ items, onSaved }: INewPlanItems) => {
      // TODO: send one request when the API can save many items at once.
      for (const [index, item] of items.entries()) {
        await createPlanItem({ ...item, date })
        onSaved(items.slice(index + 1))
      }
    },
  })
  const { mutateAsync: addTask } = useMutation({ mutationFn: createTask })
  const { mutateAsync: applyTemplate } = useMutation({ mutationFn: applyDayTemplate })
  const { mutateAsync: changeItem } = useMutation({ mutationFn: updatePlanItem })
  const { mutateAsync: deleteItem } = useMutation({ mutationFn: deletePlanItem })
  const { mutateAsync: importItems } = useMutation({ mutationFn: importPlanItems })

  const update = (change: (planner: IPlanner) => IPlanner) =>
    queryClient.setQueryData<IPlanner>(queryKey, (current) => current && change(current))

  const scheduleTask = (task: TTask, startTime: string) => {
    const { estimatedSeconds, id: taskId, title } = task
    const durationSeconds = estimatedSeconds ?? defaultItemSeconds
    return save({
      request: () => createPlanItem({ date, durationSeconds, startTime, taskId, title, type: 'TASK' }),
      show: () => update((current) => ({ ...current, tasks: current.tasks.filter(({ id }) => id !== taskId) })),
      undo: () => update((current) => ({ ...current, tasks: [task, ...current.tasks] })),
    })
  }

  const show = (changed: TPlanItem) =>
    update((current) => ({
      ...current,
      items: current.items.map((item) => (item.id === changed.id ? changed : item)),
    }))

  const toggleSkipped = (item: TPlanItem) => {
    const status = item.status === 'SKIPPED' ? 'PLANNED' : 'SKIPPED'
    return save({
      request: () => updatePlanItem({ id: item.id, status }),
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
    planner,
    retry,
    scheduleTask,
    toggleSkipped,
    unsaved,
  }
}
