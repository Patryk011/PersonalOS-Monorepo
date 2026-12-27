import { useMutation, useQuery } from '@tanstack/react-query'

import { deleteFocusSession, logFocusSession, updateFocusSession } from '@api/focusSessions/focusSessions.api'

import { loadFocusSessions } from './useFocusSessions.utils'

export const useFocusSessions = (from: string, to: string) => {
  const {
    data: focus,
    isLoadingError: hasFailed,
    refetch: retry,
  } = useQuery({ queryFn: () => loadFocusSessions(from, to), queryKey: ['focus-sessions', from, to] })
  const { mutateAsync: addSession } = useMutation({ mutationFn: logFocusSession })
  const { mutateAsync: changeSession } = useMutation({ mutationFn: updateFocusSession })
  const { mutateAsync: deleteSession } = useMutation({ mutationFn: deleteFocusSession })

  return { addSession, changeSession, deleteSession, focus, hasFailed, retry }
}
