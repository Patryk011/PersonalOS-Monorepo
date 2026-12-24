import { useSyncExternalStore } from 'react'

import { subscribeToClock } from '../useClock/useClock.utils'
import { getSecond, getSecondAtBuild } from './useNow.utils'

export const useNow = () => useSyncExternalStore(subscribeToClock, getSecond, getSecondAtBuild)
