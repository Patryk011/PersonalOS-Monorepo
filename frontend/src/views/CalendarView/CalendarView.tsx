'use client'

import { useState } from 'react'

import { findMonthStart } from '@utils/findMonthStart/findMonthStart'
import { findWeekStart } from '@utils/findWeekStart/findWeekStart'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'
import { useCalendarView } from '@hooks/useCalendarView/useCalendarView'
import { useSelectedDay } from '@hooks/useSelectedDay/useSelectedDay'

import type { TItemTypes } from './CalendarView.types'
import { toCalendarHref } from './CalendarView.utils'
import { CalendarFilters } from './sections/CalendarFilters/CalendarFilters'
import { Month } from './sections/Month/Month'
import { Week } from './sections/Week/Week'

export const CalendarView = () => {
  const { day } = useSelectedDay()
  const view = useCalendarView()
  const { settings } = useSettings()
  const [hiddenTypes, setHiddenTypes] = useState<TItemTypes>([])

  if (!day || !settings) {
    return null
  }

  const Period = view === 'month' ? Month : Week
  const from = findWeekStart(view === 'month' ? findMonthStart(day) : day, settings.weekStartsOn)

  return (
    <Period
      filters={<CalendarFilters hiddenTypes={hiddenTypes} onChange={setHiddenTypes} />}
      from={from}
      hiddenTypes={hiddenTypes}
      key={toCalendarHref(from, view)}
      selectedDay={day}
    />
  )
}
