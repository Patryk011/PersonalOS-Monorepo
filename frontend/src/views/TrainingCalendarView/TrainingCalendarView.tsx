'use client'

import { findWeekStart } from '@utils/findWeekStart/findWeekStart'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'
import { useSelectedDay } from '@hooks/useSelectedDay/useSelectedDay'
import { useToday } from '@hooks/useToday/useToday'

import { TrainingPeriod } from './sections/TrainingPeriod/TrainingPeriod'

export const TrainingCalendarView = () => {
  const { day } = useSelectedDay()
  const { settings } = useSettings()
  const today = useToday()

  if (!day || !settings || !today) {
    return null
  }

  const from = findWeekStart(day, settings.weekStartsOn)

  return (
    <TrainingPeriod from={from} key={toIsoDay(from)} today={toIsoDay(today)} weekStartsOn={settings.weekStartsOn} />
  )
}
