import type { TFinanceSummary } from '@hooks/useFinanceSummary/useFinanceSummary.types'

export interface IPreviousMonthProps {
  summary: TFinanceSummary
  today: Date
}
