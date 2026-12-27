import { useRef } from 'react'

import { apiRequest } from '@services/api/apiRequest'

import { useLoad } from '../useLoad/useLoad'
import { useOptimisticSave } from '../useOptimisticSave/useOptimisticSave'
import type { TFocusSuggestion, TFocusTargets } from './useFocusProgression.types'
import { loadFocusProgression, pickTargets, saveFocusTargets } from './useFocusProgression.utils'

export const useFocusProgression = () => {
  const { data, hasFailed, retry, update } = useLoad(loadFocusProgression)
  const { save, unsaved } = useOptimisticSave()
  const lastRequest = useRef<Promise<unknown>>(Promise.resolve())

  const refresh = () => loadFocusProgression().then((next) => update(() => next), retry)

  const sendInOrder = (request: () => Promise<unknown>) => {
    lastRequest.current = lastRequest.current.catch(() => undefined).then(request)
    return lastRequest.current
  }

  const changeTargets = (change: Partial<TFocusTargets>) => {
    if (!data) {
      return
    }
    const targets = { ...data.targets, ...change }
    return save({
      request: () =>
        sendInOrder(async () => {
          await saveFocusTargets(targets)
          const progression = await apiRequest('get', '/api/v1/focus/progression')
          update((current) => ({ ...current, ...progression, suggestionBase: targets }))
        }),
      show: () => update((current) => ({ ...current, targets })),
      undo: refresh,
    })
  }

  const acceptSuggestion = (suggestion: TFocusSuggestion) => {
    if (!data) {
      return
    }
    const targets = { ...data.targets, ...pickTargets(suggestion) }
    return save({
      request: () =>
        sendInOrder(async () => {
          await apiRequest('post', '/api/v1/focus/progression/suggestions/{id}/accept', undefined, suggestion.id)
          // The API accepts from the start of the week, where targets changed later in that week still win.
          await saveFocusTargets(targets)
          await refresh()
        }),
      show: () => update((current) => ({ ...current, suggestion: null, targets })),
      undo: refresh,
    })
  }

  const dismissSuggestion = ({ id }: TFocusSuggestion) =>
    save({
      request: () =>
        sendInOrder(() => apiRequest('post', '/api/v1/focus/progression/suggestions/{id}/dismiss', undefined, id)),
      show: () => update((current) => ({ ...current, suggestion: null })),
      undo: refresh,
    })

  const planDeloadWeek = async (weekStart: string) => {
    await apiRequest('put', '/api/v1/focus/progression/deload-week', { weekStart })
    await refresh()
  }

  return {
    acceptSuggestion,
    changeTargets,
    dismissSuggestion,
    hasFailed,
    planDeloadWeek,
    progression: data,
    retry,
    unsaved,
  }
}
