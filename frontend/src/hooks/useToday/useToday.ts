import { useSyncExternalStore } from 'react'

import { getToday, getTodayAtBuild, subscribeToVisibility } from './useToday.utils'

export const useToday = () => {
  const today = useSyncExternalStore(subscribeToVisibility, getToday, getTodayAtBuild)
  return today === null ? null : new Date(today)
}
