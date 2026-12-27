import { useLoad } from '../useLoad/useLoad'
import { loadFocusSessions } from './useFocusSessions.utils'

export const useFocusSessions = (from: string, to: string) => {
  const { data, hasFailed, retry } = useLoad(() => loadFocusSessions(from, to))

  return { focus: data, hasFailed, retry }
}
