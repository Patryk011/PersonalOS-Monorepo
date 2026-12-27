'use client'

import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'
import { useToday } from '@hooks/useToday/useToday'

import { MonthIncome } from './sections/MonthIncome/MonthIncome'

export const IncomeView = () => {
  const { settings } = useSettings()
  const today = useToday()

  if (!settings || !today) {
    return null
  }

  return <MonthIncome currency={settings.currency} key={toIsoDay(today)} today={today} />
}
