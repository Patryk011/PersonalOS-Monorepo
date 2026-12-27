import type { TSchemas } from '@api/api.types'

import type { TMoney } from '@hooks/api/transactions/useTransactions/useTransactions.types'

export type TMonthTotal = TSchemas['FinanceMonthTotal']

export type TTrends = TSchemas['FinanceCategoryTrendsResponse']

export interface IMonthPlan {
  expenses: TMoney
  income: TMoney
  savings?: TMoney
}
