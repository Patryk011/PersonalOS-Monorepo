import { useSyncExternalStore } from 'react'

import { getTime, getTimeAtBuild, subscribeToClock } from './useClock.utils'

export const useClock = (timeZone?: string) =>
  useSyncExternalStore(subscribeToClock, () => getTime(timeZone), getTimeAtBuild)
