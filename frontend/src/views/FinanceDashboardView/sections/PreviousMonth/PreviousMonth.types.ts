import type { TFinanceSummary } from '@hooks/api/financeReports/useFinanceSummary/useFinanceSummary.types'

export interface IPreviousMonthProps {
  summary: TFinanceSummary
  today: Date
}
