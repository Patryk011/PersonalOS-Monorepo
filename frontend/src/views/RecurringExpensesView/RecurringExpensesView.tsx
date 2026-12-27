'use client'

import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'
import { useToday } from '@hooks/useToday/useToday'

import { Bills } from './sections/Bills/Bills'

export const RecurringExpensesView = () => {
  const { settings } = useSettings()
  const today = useToday()

  if (!settings || !today) {
    return null
  }

  return <Bills currency={settings.currency} key={toIsoDay(today)} today={today} />
}
