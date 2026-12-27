'use client'

import { useState } from 'react'

import { toIsoDay } from '@utils/toIsoDay/toIsoDay'
import { toMonthKey } from '@utils/toMonthKey/toMonthKey'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'
import { useToday } from '@hooks/useToday/useToday'

import { TransactionJournal } from './sections/TransactionJournal/TransactionJournal'
import type { IFilters } from './sections/TransactionJournal/TransactionJournal.types'

export const TransactionsView = () => {
  const { settings } = useSettings()
  const today = useToday()
  const [filters, setFilters] = useState<IFilters>({})

  if (!settings || !today) {
    return null
  }

  const month = filters.month ?? toMonthKey(today)

  return (
    <TransactionJournal
      currency={settings.currency}
      filters={filters}
      key={`${month} ${toIsoDay(today)}`}
      month={month}
      onFilter={setFilters}
      today={today}
    />
  )
}
