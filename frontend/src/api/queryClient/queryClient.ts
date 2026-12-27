import { MutationCache, notifyManager, type Query, QueryCache, QueryClient } from '@tanstack/react-query'

import { isSignedOut, shouldRetry } from './queryClient.utils'

// The default timeout shows a changed switch or radio in its old state for a moment.
notifyManager.setScheduler(queueMicrotask)

const isRefreshed = ({ meta }: Query) => !meta?.isKept

export const createQueryClient = (onSignedOut: () => void) => {
  let unfinishedChanges = 0

  const handleError = (error: unknown) => {
    if (isSignedOut(error)) {
      // Another person may use this browser next.
      queryClient.removeQueries({ type: 'inactive' })
      onSignedOut()
    }
  }

  const refreshQueries = async () => {
    unfinishedChanges -= 1
    if (unfinishedChanges > 0) {
      return
    }
    queryClient.removeQueries({ predicate: isRefreshed, type: 'inactive' })
    await queryClient.invalidateQueries({ predicate: isRefreshed })
  }

  const queryClient: QueryClient = new QueryClient({
    defaultOptions: {
      mutations: { networkMode: 'always' },
      queries: {
        networkMode: 'always',
        refetchOnReconnect: 'always',
        refetchOnWindowFocus: false,
        retry: shouldRetry,
        staleTime: 30_000,
      },
    },
    mutationCache: new MutationCache({
      onError: (error) => {
        handleError(error)
        refreshQueries()
      },
      onMutate: () => {
        unfinishedChanges += 1
      },
      // A page that could not load again after a saved change starts over instead of showing old data as current.
      onSuccess: async () => {
        await refreshQueries()
        queryClient.resetQueries({ predicate: (query) => isRefreshed(query) && query.state.status === 'error' })
      },
    }),
    queryCache: new QueryCache({ onError: handleError }),
  })

  return queryClient
}
