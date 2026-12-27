'use client'

import { findWeekStart } from '@utils/findWeekStart/findWeekStart'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'
import { useSelectedDay } from '@hooks/useSelectedDay/useSelectedDay'

import { SessionWeek } from './sections/SessionWeek/SessionWeek'

export const FocusSessionsView = () => {
  const { day } = useSelectedDay()
  const { settings } = useSettings()

  if (!day || !settings) {
    return null
  }

  const from = findWeekStart(day, settings.weekStartsOn)

  return <SessionWeek from={from} key={from.toDateString()} />
}
