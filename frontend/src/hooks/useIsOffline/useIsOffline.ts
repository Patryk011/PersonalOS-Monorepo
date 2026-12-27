import { useEffect, useSyncExternalStore } from 'react'

import { announceChange } from '../useLoad/useLoad.utils'

const subscribe = (onChange: () => void) => {
  window.addEventListener('offline', onChange)
  window.addEventListener('online', onChange)
  return () => {
    window.removeEventListener('offline', onChange)
    window.removeEventListener('online', onChange)
  }
}

export const useIsOffline = () => {
  const isOffline = useSyncExternalStore(
    subscribe,
    () => !navigator.onLine,
    () => false,
  )

  useEffect(() => {
    window.addEventListener('online', announceChange)
    return () => window.removeEventListener('online', announceChange)
  }, [])

  return isOffline
}
