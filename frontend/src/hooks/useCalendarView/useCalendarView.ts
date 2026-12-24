import { useSearchParams } from 'next/navigation'

import type { TCalendarView } from './useCalendarView.types'

export const useCalendarView = (): TCalendarView => (useSearchParams().get('view') === 'month' ? 'month' : 'week')
