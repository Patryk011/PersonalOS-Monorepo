'use client'

import { useState } from 'react'

import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { useSelectedDay } from '@hooks/useSelectedDay/useSelectedDay'
import { useSettings } from '@hooks/useSettings/useSettings'

import type { TItemTypes } from './CalendarView.types'
import { findWeekStart } from './CalendarView.utils'
import { CalendarFilters } from './sections/CalendarFilters/CalendarFilters'
import { Week } from './sections/Week/Week'

export const CalendarView = () => {
  const { day } = useSelectedDay()
  const { settings } = useSettings()
  const [hiddenTypes, setHiddenTypes] = useState<TItemTypes>([])

  if (!day || !settings) {
    return null
  }

  const from = findWeekStart(day, settings.weekStartsOn)

  return (
    <Week
      filters={<CalendarFilters hiddenTypes={hiddenTypes} onChange={setHiddenTypes} />}
      from={from}
      hiddenTypes={hiddenTypes}
      key={toIsoDay(from)}
      selectedDay={day}
    />
  )
}
