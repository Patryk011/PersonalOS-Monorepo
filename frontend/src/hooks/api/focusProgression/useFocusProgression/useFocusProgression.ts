import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  acceptFocusSuggestion,
  dismissFocusSuggestion,
  planFocusDeloadWeek,
} from '@api/focusProgression/focusProgression.api'

import { useOptimisticSave } from '@hooks/useOptimisticSave/useOptimisticSave'

import type { IFocusProgression, TFocusSuggestion, TFocusTargets } from './useFocusProgression.types'
import { loadFocusProgression, pickTargets, saveTargets } from './useFocusProgression.utils'

const queryKey = ['focus-progression']

export const useFocusProgression = () => {
  const queryClient = useQueryClient()
  const {
    data: progression,
    isLoadingError: hasFailed,
    refetch: retry,
  } = useQuery({ queryFn: loadFocusProgression, queryKey })
  // Quick changes are sent one after another, so the last one also wins on the server.
  const { save, unsaved } = useOptimisticSave('focus-progression')
  const { mutateAsync: planDeloadWeek } = useMutation({ mutationFn: planFocusDeloadWeek })

  const show = (next?: IFocusProgression) => queryClient.setQueryData(queryKey, next)

  const change = (request: () => Promise<unknown>, next: Partial<IFocusProgression>) => {
    if (!progression) {
      return
    }
    return save({
      request,
      show: () => show({ ...progression, ...next }),
      undo: () => show(progression),
    })
  }

  const changeTargets = (values: Partial<TFocusTargets>) => {
    if (!progression) {
      return
    }
    const targets = { ...progression.targets, ...values }
    return change(() => saveTargets(targets), { targets })
  }

  const acceptSuggestion = (suggestion: TFocusSuggestion) => {
    if (!progression) {
      return
    }
    const targets = { ...progression.targets, ...pickTargets(suggestion) }
    return change(() => acceptFocusSuggestion({ id: suggestion.id }), { suggestion: null, targets })
  }

  const dismissSuggestion = ({ id }: TFocusSuggestion) =>
    change(() => dismissFocusSuggestion({ id }), { suggestion: null })

  return {
    acceptSuggestion,
    changeTargets,
    dismissSuggestion,
    hasFailed,
    planDeloadWeek,
    progression,
    retry,
    unsaved,
  }
}
