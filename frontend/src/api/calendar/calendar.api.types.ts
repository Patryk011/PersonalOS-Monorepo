import type { paths } from '@api/schema'

export type TGetCalendarParams = paths['/api/v1/calendar']['get']['parameters']['query']

export type TGetCalendarResponse = paths['/api/v1/calendar']['get']['responses']['200']['content']['application/json']
