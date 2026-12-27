import type { paths } from '@api/schema'

export type TGetDashboardParams = NonNullable<paths['/api/v1/dashboard']['get']['parameters']['query']>

export type TGetDashboardResponse = paths['/api/v1/dashboard']['get']['responses']['200']['content']['application/json']
