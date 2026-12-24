import { apiRequest } from '@services/api/apiRequest'

export const loadPlanner = async (date: string) => {
  const [{ items, overlaps }, tasks] = await Promise.all([
    apiRequest('get', '/api/v1/plan-items', { date }),
    apiRequest('get', '/api/v1/tasks', { unscheduledOnly: true }),
  ])
  return { items, overlaps, tasks }
}
