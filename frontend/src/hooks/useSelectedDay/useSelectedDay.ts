import { useSearchParams } from 'next/navigation'

import { useToday } from '../useToday/useToday'
import { parseDay } from './useSelectedDay.utils'

export const useSelectedDay = () => {
  const today = useToday()
  const day = parseDay(useSearchParams().get('date')) ?? today

  return { day, isToday: day?.getTime() === today?.getTime() }
}
