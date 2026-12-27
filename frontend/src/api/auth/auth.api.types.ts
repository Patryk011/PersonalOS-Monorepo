import type { paths } from '@api/schema'

export type TLoginParams = paths['/api/v1/auth/login']['post']['requestBody']['content']['application/json']

export type TLoginResponse = paths['/api/v1/auth/login']['post']['responses']['200']['content']['application/json']

export type TRegisterParams = paths['/api/v1/auth/register']['post']['requestBody']['content']['application/json']

export type TRegisterResponse =
  paths['/api/v1/auth/register']['post']['responses']['201']['content']['application/json']

export type TRequestPasswordResetParams =
  paths['/api/v1/auth/password-reset']['post']['requestBody']['content']['application/json']

export type TConfirmPasswordResetParams =
  paths['/api/v1/auth/password-reset/confirm']['post']['requestBody']['content']['application/json']
