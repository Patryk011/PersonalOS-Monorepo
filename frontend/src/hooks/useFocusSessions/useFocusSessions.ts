import { apiRequest } from '@services/api/apiRequest'

import { useLoad } from '../useLoad/useLoad'
import type { TFocusSessionChange, TNewFocusSession } from './useFocusSessions.types'
import { loadFocusSessions } from './useFocusSessions.utils'

export const useFocusSessions = (from: string, to: string) => {
  const { data, hasFailed, retry, update } = useLoad(() => loadFocusSessions(from, to))

  const refresh = () => loadFocusSessions(from, to).then((focus) => update(() => focus), retry)

  const addSession = async (session: TNewFocusSession) => {
    await apiRequest('post', '/api/v1/focus/sessions/manual', session)
    await refresh()
  }

  const changeSession = async (sessionId: string, change: TFocusSessionChange) => {
    await apiRequest('patch', '/api/v1/focus/sessions/{id}', change, sessionId)
    await refresh()
  }

  const deleteSession = async (sessionId: string) => {
    await apiRequest('delete', '/api/v1/focus/sessions/{id}', undefined, sessionId)
    await refresh()
  }

  return { addSession, changeSession, deleteSession, focus: data, hasFailed, retry }
}
