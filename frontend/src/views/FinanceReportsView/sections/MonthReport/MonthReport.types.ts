import type { IMonthPlan, TMonthTotal } from '@hooks/api/financeReports/useMonthReport/useMonthReport.types'

export interface IMonthReportProps {
  day: Date
  today: Date
}

export interface IMonthFigures {
  isPast: boolean
  plan?: IMonthPlan
  previous?: TMonthTotal
  total: TMonthTotal
}
