import type { paths } from '@api/schema'

export type TGetFocusSummaryParams = NonNullable<paths['/api/v1/focus/summary']['get']['parameters']['query']>

export type TGetFocusSummaryResponse =
  paths['/api/v1/focus/summary']['get']['responses']['200']['content']['application/json']

export type TGetFocusDailyStatsParams = NonNullable<paths['/api/v1/focus/daily-stats']['get']['parameters']['query']>

export type TGetFocusDailyStatsResponse =
  paths['/api/v1/focus/daily-stats']['get']['responses']['200']['content']['application/json']

export type TGetFocusHourlyStatsParams = NonNullable<paths['/api/v1/focus/hourly-stats']['get']['parameters']['query']>

export type TGetFocusHourlyStatsResponse =
  paths['/api/v1/focus/hourly-stats']['get']['responses']['200']['content']['application/json']

export type TGetFocusTargetsParams = NonNullable<paths['/api/v1/focus/targets']['get']['parameters']['query']>

export type TGetFocusTargetsResponse =
  paths['/api/v1/focus/targets']['get']['responses']['200']['content']['application/json']

export type TSaveFocusTargetsParams =
  paths['/api/v1/focus/targets']['put']['requestBody']['content']['application/json']

export type TSaveFocusTargetsResponse =
  paths['/api/v1/focus/targets']['put']['responses']['200']['content']['application/json']
