'use client'

import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'
import { useToday } from '@hooks/useToday/useToday'

import { FitnessOverview } from './sections/FitnessOverview/FitnessOverview'

export const FitnessDashboardView = () => {
  const { settings } = useSettings()
  const today = useToday()

  if (!settings || !today) {
    return null
  }

  return (
    <FitnessOverview
      key={toIsoDay(today)}
      timeZone={settings.timezone}
      today={today}
      weekStartsOn={settings.weekStartsOn}
    />
  )
}
