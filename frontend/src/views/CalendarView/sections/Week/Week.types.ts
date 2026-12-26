import type { ReactNode } from 'react'

import type { TItemTypes } from '../../CalendarView.types'

export interface IWeekProps {
  filters: ReactNode
  from: Date
  hiddenTypes: TItemTypes
  selectedDay: Date
}
