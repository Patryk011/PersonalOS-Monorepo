import { useLoad } from '../useLoad/useLoad'
import { loadFocusStatistics } from './useFocusStatistics.utils'

export const useFocusStatistics = () => {
  const { data, hasFailed, retry } = useLoad(loadFocusStatistics)

  return { hasFailed, retry, statistics: data }
}
