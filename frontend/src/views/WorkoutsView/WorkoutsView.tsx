'use client'

import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'
import { useToday } from '@hooks/useToday/useToday'

import { WorkoutJournal } from './sections/WorkoutJournal/WorkoutJournal'

export const WorkoutsView = () => {
  const { settings } = useSettings()
  const today = useToday()

  if (!settings || !today) {
    return null
  }

  return (
    <WorkoutJournal
      key={toIsoDay(today)}
      timeZone={settings.timezone}
      today={today}
      weekStartsOn={settings.weekStartsOn}
    />
  )
}
