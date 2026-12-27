import type { TFinanceSummary } from '@hooks/useFinanceSummary/useFinanceSummary.types'

export interface IMonthBalanceProps {
  summary: TFinanceSummary
  today: Date
}
