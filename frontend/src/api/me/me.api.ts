import { axiosInstance } from '@api/axiosInstance/axiosInstance'

import type {
  TChangePasswordParams,
  TDeleteMeParams,
  TGetMeResponse,
  TGetSettingsResponse,
  TUpdateMeParams,
  TUpdateMeResponse,
  TUpdateSettingsParams,
  TUpdateSettingsResponse,
} from './me.api.types'

export const getMe = () => axiosInstance.get<TGetMeResponse>('/me').then((response) => response.data)

export const updateMe = (params: TUpdateMeParams) =>
  axiosInstance.patch<TUpdateMeResponse>('/me', params).then((response) => response.data)

export const deleteMe = (params: TDeleteMeParams) => axiosInstance.delete('/me', { data: params }).then(() => undefined)

export const getSettings = () =>
  axiosInstance.get<TGetSettingsResponse>('/me/settings').then((response) => response.data)

export const updateSettings = (params: TUpdateSettingsParams) =>
  axiosInstance.patch<TUpdateSettingsResponse>('/me/settings', params).then((response) => response.data)

export const changePassword = (params: TChangePasswordParams) =>
  axiosInstance.post('/me/password', params).then(() => undefined)

export const exportMe = () =>
  axiosInstance.get<Blob>('/me/export', { responseType: 'blob' }).then((response) => response.data)
