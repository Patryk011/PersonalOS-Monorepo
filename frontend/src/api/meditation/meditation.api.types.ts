import type { paths } from '@api/schema'

export type TGetMeditationSummaryParams = NonNullable<paths['/api/v1/meditation/summary']['get']['parameters']['query']>

export type TGetMeditationSummaryResponse =
  paths['/api/v1/meditation/summary']['get']['responses']['200']['content']['application/json']

export type TGetMeditationSessionsParams = NonNullable<
  paths['/api/v1/meditation/sessions']['get']['parameters']['query']
>

export type TGetMeditationSessionsResponse =
  paths['/api/v1/meditation/sessions']['get']['responses']['200']['content']['application/json']

export type TStartMeditationSessionParams =
  paths['/api/v1/meditation/sessions']['post']['requestBody']['content']['application/json']

export type TStartMeditationSessionResponse =
  paths['/api/v1/meditation/sessions']['post']['responses']['201']['content']['application/json']

export type TUpdateMeditationSessionParams = paths['/api/v1/meditation/sessions/{id}']['patch']['parameters']['path'] &
  paths['/api/v1/meditation/sessions/{id}']['patch']['requestBody']['content']['application/json']

export type TUpdateMeditationSessionResponse =
  paths['/api/v1/meditation/sessions/{id}']['patch']['responses']['200']['content']['application/json']

export type TPauseMeditationSessionParams =
  paths['/api/v1/meditation/sessions/{id}/pause']['post']['parameters']['path']

export type TPauseMeditationSessionResponse =
  paths['/api/v1/meditation/sessions/{id}/pause']['post']['responses']['200']['content']['application/json']

export type TResumeMeditationSessionParams =
  paths['/api/v1/meditation/sessions/{id}/resume']['post']['parameters']['path']

export type TResumeMeditationSessionResponse =
  paths['/api/v1/meditation/sessions/{id}/resume']['post']['responses']['200']['content']['application/json']

export type TCancelMeditationSessionParams =
  paths['/api/v1/meditation/sessions/{id}/cancel']['post']['parameters']['path']

export type TCancelMeditationSessionResponse =
  paths['/api/v1/meditation/sessions/{id}/cancel']['post']['responses']['200']['content']['application/json']

export type TFinishMeditationSessionParams =
  paths['/api/v1/meditation/sessions/{id}/finish']['post']['parameters']['path'] &
    NonNullable<paths['/api/v1/meditation/sessions/{id}/finish']['post']['requestBody']>['content']['application/json']

export type TFinishMeditationSessionResponse =
  paths['/api/v1/meditation/sessions/{id}/finish']['post']['responses']['200']['content']['application/json']
