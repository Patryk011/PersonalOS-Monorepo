'use client'

import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'
import { useToday } from '@hooks/useToday/useToday'

import { Savings } from './sections/Savings/Savings'

export const SavingsGoalsView = () => {
  const { settings } = useSettings()
  const today = useToday()

  if (!settings || !today) {
    return null
  }

  return <Savings currency={settings.currency} key={toIsoDay(today)} today={today} />
}
