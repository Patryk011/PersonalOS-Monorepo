import type { IMonthPlan, TMonthTotal } from '@hooks/useMonthReport/useMonthReport.types'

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
