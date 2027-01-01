import type { paths } from '@api/schema'

export type TGetFocusSessionsParams = NonNullable<paths['/api/v1/focus/sessions']['get']['parameters']['query']>

export type TGetFocusSessionsResponse =
  paths['/api/v1/focus/sessions']['get']['responses']['200']['content']['application/json']

export type TStartFocusSessionParams =
  paths['/api/v1/focus/sessions']['post']['requestBody']['content']['application/json']

export type TStartFocusSessionResponse =
  paths['/api/v1/focus/sessions']['post']['responses']['201']['content']['application/json']

export type TLogFocusSessionParams =
  paths['/api/v1/focus/sessions/manual']['post']['requestBody']['content']['application/json']

export type TLogFocusSessionResponse =
  paths['/api/v1/focus/sessions/manual']['post']['responses']['201']['content']['application/json']

export type TUpdateFocusSessionParams = paths['/api/v1/focus/sessions/{id}']['patch']['parameters']['path'] &
  paths['/api/v1/focus/sessions/{id}']['patch']['requestBody']['content']['application/json']

export type TUpdateFocusSessionResponse =
  paths['/api/v1/focus/sessions/{id}']['patch']['responses']['200']['content']['application/json']

export type TDeleteFocusSessionParams = paths['/api/v1/focus/sessions/{id}']['delete']['parameters']['path']

export type TPauseFocusSessionParams = paths['/api/v1/focus/sessions/{id}/pause']['post']['parameters']['path']

export type TPauseFocusSessionResponse =
  paths['/api/v1/focus/sessions/{id}/pause']['post']['responses']['200']['content']['application/json']

export type TResumeFocusSessionParams = paths['/api/v1/focus/sessions/{id}/resume']['post']['parameters']['path']

export type TResumeFocusSessionResponse =
  paths['/api/v1/focus/sessions/{id}/resume']['post']['responses']['200']['content']['application/json']

export type TCancelFocusSessionParams = paths['/api/v1/focus/sessions/{id}/cancel']['post']['parameters']['path']

export type TCancelFocusSessionResponse =
  paths['/api/v1/focus/sessions/{id}/cancel']['post']['responses']['200']['content']['application/json']

export type TFinishFocusSessionParams = paths['/api/v1/focus/sessions/{id}/finish']['post']['parameters']['path'] &
  NonNullable<paths['/api/v1/focus/sessions/{id}/finish']['post']['requestBody']>['content']['application/json']

export type TFinishFocusSessionResponse =
  paths['/api/v1/focus/sessions/{id}/finish']['post']['responses']['200']['content']['application/json']
