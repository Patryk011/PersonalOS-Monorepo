import type { paths } from '@api/schema'

export type TGetMeResponse = paths['/api/v1/me']['get']['responses']['200']['content']['application/json']

export type TUpdateMeParams = paths['/api/v1/me']['patch']['requestBody']['content']['application/json']

export type TUpdateMeResponse = paths['/api/v1/me']['patch']['responses']['200']['content']['application/json']

export type TDeleteMeParams = paths['/api/v1/me']['delete']['requestBody']['content']['application/json']

export type TGetSettingsResponse =
  paths['/api/v1/me/settings']['get']['responses']['200']['content']['application/json']

export type TUpdateSettingsParams = paths['/api/v1/me/settings']['patch']['requestBody']['content']['application/json']

export type TUpdateSettingsResponse =
  paths['/api/v1/me/settings']['patch']['responses']['200']['content']['application/json']

export type TChangePasswordParams = paths['/api/v1/me/password']['post']['requestBody']['content']['application/json']
