import type { TMoney } from '@hooks/api/transactions/useTransactions/useTransactions.types'

export interface IMonthChartProps {
  id: string
  lastMonth?: number
  title: string
  totals: ReadonlyArray<{ amount: TMoney; month: string }>
}
