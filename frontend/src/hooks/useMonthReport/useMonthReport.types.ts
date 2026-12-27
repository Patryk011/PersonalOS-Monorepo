import type { TSchemas } from '@services/api/api.types'

import type { TMoney } from '../useTransactions/useTransactions.types'

export type TMonthTotal = TSchemas['FinanceMonthTotal']

export type TTrends = TSchemas['FinanceCategoryTrendsResponse']

export interface IMonthPlan {
  expenses: TMoney
  income: TMoney
  savings?: TMoney
}
