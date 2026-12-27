import { findMonthStart } from '@utils/findMonthStart/findMonthStart'
import { toMonthKey } from '@utils/toMonthKey/toMonthKey'

import { apiRequest } from '@services/api/apiRequest'

import { useLoad } from '../useLoad/useLoad'
import { toMonthPlan } from './useMonthReport.utils'

const comparedMonths = 4

const loadMonth = async (day: Date) => {
  const { months } = await apiRequest('get', '/api/v1/finance/reports/yearly', { year: day.getFullYear() })
  return months.find(({ month }) => month === toMonthKey(day))
}

export const useMonthReport = (day: Date, isPast: boolean) => {
  const month = toMonthKey(day)

  const loadReport = async () => {
    // TODO: load the plan of past months too, once GET /summary stops adding planned payments to them.
    const [total, previous, trends, summary] = await Promise.all([
      loadMonth(day),
      loadMonth(findMonthStart(day, -1)),
      apiRequest('get', '/api/v1/finance/reports/category-trends', { month, months: comparedMonths }),
      isPast ? undefined : apiRequest('get', '/api/v1/finance/summary', { month }),
    ])
    return { plan: summary && toMonthPlan(summary), previous, total, trends }
  }

  const { data, hasFailed, retry } = useLoad(loadReport)

  return { hasFailed, report: data, retry }
}
