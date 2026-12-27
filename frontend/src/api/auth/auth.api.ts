import { axiosInstance } from '@api/axiosInstance/axiosInstance'

import type {
  TConfirmPasswordResetParams,
  TLoginParams,
  TLoginResponse,
  TRegisterParams,
  TRegisterResponse,
  TRequestPasswordResetParams,
} from './auth.api.types'

export const login = (params: TLoginParams) =>
  axiosInstance.post<TLoginResponse>('/auth/login', params).then((response) => response.data)

export const logout = () => axiosInstance.post('/auth/logout').then(() => undefined)

export const register = (params: TRegisterParams) =>
  axiosInstance.post<TRegisterResponse>('/auth/register', params).then((response) => response.data)

export const requestPasswordReset = (params: TRequestPasswordResetParams) =>
  axiosInstance.post('/auth/password-reset', params).then(() => undefined)

export const confirmPasswordReset = (params: TConfirmPasswordResetParams) =>
  axiosInstance.post('/auth/password-reset/confirm', params).then(() => undefined)
