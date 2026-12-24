import { useSyncExternalStore } from 'react'

import { useSession } from '../useSession/useSession'
import { getToday, getTodayAtBuild, subscribeToVisibility } from './useToday.utils'

export const useToday = () => {
  const timeZone = useSession()?.data?.settings.timezone
  const today = useSyncExternalStore(subscribeToVisibility, () => getToday(timeZone), getTodayAtBuild)
  return today === null ? null : new Date(today)
}
