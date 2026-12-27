import type { paths } from '@api/schema'

export type TGetFinanceSummaryParams = NonNullable<paths['/api/v1/finance/summary']['get']['parameters']['query']>

export type TGetFinanceSummaryResponse =
  paths['/api/v1/finance/summary']['get']['responses']['200']['content']['application/json']

export type TGetYearlyReportParams = NonNullable<paths['/api/v1/finance/reports/yearly']['get']['parameters']['query']>

export type TGetYearlyReportResponse =
  paths['/api/v1/finance/reports/yearly']['get']['responses']['200']['content']['application/json']

export type TGetCategoryTrendsParams = NonNullable<
  paths['/api/v1/finance/reports/category-trends']['get']['parameters']['query']
>

export type TGetCategoryTrendsResponse =
  paths['/api/v1/finance/reports/category-trends']['get']['responses']['200']['content']['application/json']
