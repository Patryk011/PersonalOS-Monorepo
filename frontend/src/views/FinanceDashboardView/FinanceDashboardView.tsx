'use client'

import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { useToday } from '@hooks/useToday/useToday'

import { FinanceOverview } from './sections/FinanceOverview/FinanceOverview'

export const FinanceDashboardView = () => {
  const today = useToday()

  if (!today) {
    return null
  }

  return <FinanceOverview key={toIsoDay(today)} today={today} />
}
