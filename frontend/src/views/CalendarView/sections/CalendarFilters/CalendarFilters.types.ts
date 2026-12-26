import type { TAppModule } from '@providers/SessionProvider/SessionProvider.types'

import type { TItemTypes } from '../../CalendarView.types'

export interface ICalendarFilter {
  label: string
  module?: TAppModule
  types: TItemTypes
}

export interface ICalendarFiltersProps {
  hiddenTypes: TItemTypes
  onChange: (hiddenTypes: TItemTypes) => void
}
