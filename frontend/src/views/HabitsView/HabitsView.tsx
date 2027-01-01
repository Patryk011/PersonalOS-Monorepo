'use client'

import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'
import { useToday } from '@hooks/useToday/useToday'

import { Habits } from './sections/Habits/Habits'

export const HabitsView = () => {
  const { settings } = useSettings()
  const today = useToday()

  if (!settings || !today) {
    return null
  }

  return <Habits key={toIsoDay(today)} today={today} weekStartsOn={settings.weekStartsOn} />
}
