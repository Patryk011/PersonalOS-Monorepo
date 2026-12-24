import { useLoad } from '../useLoad/useLoad'
import { loadPlanner } from './usePlanner.utils'

export const usePlanner = (date: string) => {
  const { data, hasFailed, retry } = useLoad(() => loadPlanner(date))

  return { hasFailed, planner: data, retry }
}
