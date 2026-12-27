import { axiosInstance } from '@api/axiosInstance/axiosInstance'

import type {
  TGetCategoryTrendsParams,
  TGetCategoryTrendsResponse,
  TGetFinanceSummaryParams,
  TGetFinanceSummaryResponse,
  TGetYearlyReportParams,
  TGetYearlyReportResponse,
} from './financeReports.api.types'

export const getFinanceSummary = (params?: TGetFinanceSummaryParams) =>
  axiosInstance.get<TGetFinanceSummaryResponse>('/finance/summary', { params }).then((response) => response.data)

export const getYearlyReport = (params?: TGetYearlyReportParams) =>
  axiosInstance.get<TGetYearlyReportResponse>('/finance/reports/yearly', { params }).then((response) => response.data)

export const getCategoryTrends = (params?: TGetCategoryTrendsParams) =>
  axiosInstance
    .get<TGetCategoryTrendsResponse>('/finance/reports/category-trends', { params })
    .then((response) => response.data)
