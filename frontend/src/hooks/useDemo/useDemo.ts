import { useSyncExternalStore } from 'react'

import { useQueryClient } from '@tanstack/react-query'

import { endDemo, isDemo, startDemo } from '@api/demoMode/demoMode'

// Entering and leaving always open another page, which reads the value again.
const subscribe = () => () => undefined

export const useDemo = () => {
  const queryClient = useQueryClient()

  return {
    endDemo,
    isDemo: useSyncExternalStore(subscribe, isDemo, () => false),
    startDemo: () => {
      startDemo()
      queryClient.removeQueries()
    },
  }
}
