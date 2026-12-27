'use client'

import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'
import { useToday } from '@hooks/useToday/useToday'

import { MonthBudgets } from './sections/MonthBudgets/MonthBudgets'

export const BudgetsView = () => {
  const { settings } = useSettings()
  const today = useToday()

  if (!settings || !today) {
    return null
  }

  return <MonthBudgets currency={settings.currency} key={toIsoDay(today)} today={today} />
}
