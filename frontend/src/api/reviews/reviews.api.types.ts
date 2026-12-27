import type { paths } from '@api/schema'

export type TGetWeeklyReviewParams = NonNullable<paths['/api/v1/weekly-reviews']['get']['parameters']['query']>

export type TGetWeeklyReviewResponse =
  paths['/api/v1/weekly-reviews']['get']['responses']['200']['content']['application/json']

export type TSaveWeeklyReviewParams = paths['/api/v1/weekly-reviews/{weekStart}']['put']['parameters']['path'] &
  paths['/api/v1/weekly-reviews/{weekStart}']['put']['requestBody']['content']['application/json']

export type TSaveWeeklyReviewResponse =
  paths['/api/v1/weekly-reviews/{weekStart}']['put']['responses']['200']['content']['application/json']

export type TGetMonthlyReviewParams = NonNullable<paths['/api/v1/monthly-reviews']['get']['parameters']['query']>

export type TGetMonthlyReviewResponse =
  paths['/api/v1/monthly-reviews']['get']['responses']['200']['content']['application/json']
