import type { ReactNode } from 'react'

import type { TItemTypes } from '../../CalendarView.types'

export interface IMonthProps {
  filters: ReactNode
  from: Date
  hiddenTypes: TItemTypes
  selectedDay: Date
}
