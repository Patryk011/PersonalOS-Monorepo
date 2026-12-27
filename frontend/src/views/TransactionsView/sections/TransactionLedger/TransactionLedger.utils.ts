import { formatMoney } from '@utils/formatMoney/formatMoney'

import type { IEntry } from '@hooks/api/transactions/useTransactions/useTransactions.types'

export const groupByDay = (entries: ReadonlyArray<IEntry>) =>
  [...new Set(entries.map(({ date }) => date))].map((date) => ({
    date,
    entries: entries.filter((entry) => entry.date === date),
  }))

export const toDayTitle = (date: string, today: string) => {
  const day = new Date(`${date}T00:00`)
  const weekday = day.toLocaleDateString('en-GB', { weekday: 'short' })
  const dayAndMonth = day.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })
  return `${weekday}, ${dayAndMonth}${date === today ? ', today' : ''}`
}

export const toDayText = (date: string) => {
  const day = new Date(`${date}T00:00`)
  return `${day.toLocaleDateString('en-GB', { weekday: 'short' })} ${day.getDate()}`
}

export const toAmountLabel = ({ amount: { amountMinor, currency }, kind }: IEntry) =>
  `${kind === 'income' ? '+' : ''}${formatMoney(amountMinor, currency)}`
