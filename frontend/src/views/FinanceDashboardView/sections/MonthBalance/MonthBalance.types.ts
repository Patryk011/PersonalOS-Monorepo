import type { TFinanceSummary } from '@hooks/api/financeReports/useFinanceSummary/useFinanceSummary.types'

export interface IMonthBalanceProps {
  summary: TFinanceSummary
  today: Date
}
