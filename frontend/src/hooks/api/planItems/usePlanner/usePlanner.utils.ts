import { getPlanItems } from '@api/planItems/planItems.api'
import { getTasks } from '@api/tasks/tasks.api'

import type { IPlanner } from './usePlanner.types'

export const loadPlanner = async (date: string): Promise<IPlanner> => {
  const [{ items, overlaps }, tasks] = await Promise.all([getPlanItems({ date }), getTasks({ unscheduledOnly: true })])
  return { items, overlaps, tasks }
}
