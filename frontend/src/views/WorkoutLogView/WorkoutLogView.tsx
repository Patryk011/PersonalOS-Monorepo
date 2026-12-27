'use client'

import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'
import { useToday } from '@hooks/useToday/useToday'

import { WorkoutLog } from './sections/WorkoutLog/WorkoutLog'

export const WorkoutLogView = () => {
  const { settings } = useSettings()
  const today = useToday()

  if (!settings || !today) {
    return null
  }

  return <WorkoutLog key={toIsoDay(today)} timeZone={settings.timezone} today={today} />
}
