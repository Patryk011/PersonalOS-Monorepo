import type { TTrends } from '@hooks/api/financeReports/useMonthReport/useMonthReport.types'

export interface ICategoryTrendsProps {
  isCurrent: boolean
  trends: TTrends
}
