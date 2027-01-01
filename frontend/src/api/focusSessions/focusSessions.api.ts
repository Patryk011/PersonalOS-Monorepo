import { axiosInstance } from '@api/axiosInstance/axiosInstance'

import type {
  TCancelFocusSessionParams,
  TCancelFocusSessionResponse,
  TDeleteFocusSessionParams,
  TFinishFocusSessionParams,
  TFinishFocusSessionResponse,
  TGetFocusSessionsParams,
  TGetFocusSessionsResponse,
  TLogFocusSessionParams,
  TLogFocusSessionResponse,
  TPauseFocusSessionParams,
  TPauseFocusSessionResponse,
  TResumeFocusSessionParams,
  TResumeFocusSessionResponse,
  TStartFocusSessionParams,
  TStartFocusSessionResponse,
  TUpdateFocusSessionParams,
  TUpdateFocusSessionResponse,
} from './focusSessions.api.types'

export const getFocusSessions = (params?: TGetFocusSessionsParams) =>
  axiosInstance.get<TGetFocusSessionsResponse>('/focus/sessions', { params }).then((response) => response.data)

export const startFocusSession = (params: TStartFocusSessionParams) =>
  axiosInstance.post<TStartFocusSessionResponse>('/focus/sessions', params).then((response) => response.data)

export const logFocusSession = (params: TLogFocusSessionParams) =>
  axiosInstance.post<TLogFocusSessionResponse>('/focus/sessions/manual', params).then((response) => response.data)

export const updateFocusSession = ({ id, ...params }: TUpdateFocusSessionParams) =>
  axiosInstance.patch<TUpdateFocusSessionResponse>(`/focus/sessions/${id}`, params).then((response) => response.data)

export const deleteFocusSession = ({ id }: TDeleteFocusSessionParams) =>
  axiosInstance.delete(`/focus/sessions/${id}`).then(() => undefined)

export const pauseFocusSession = ({ id }: TPauseFocusSessionParams) =>
  axiosInstance.post<TPauseFocusSessionResponse>(`/focus/sessions/${id}/pause`).then((response) => response.data)

export const resumeFocusSession = ({ id }: TResumeFocusSessionParams) =>
  axiosInstance.post<TResumeFocusSessionResponse>(`/focus/sessions/${id}/resume`).then((response) => response.data)

export const cancelFocusSession = ({ id }: TCancelFocusSessionParams) =>
  axiosInstance.post<TCancelFocusSessionResponse>(`/focus/sessions/${id}/cancel`).then((response) => response.data)

export const finishFocusSession = ({ id, ...params }: TFinishFocusSessionParams) =>
  axiosInstance
    .post<TFinishFocusSessionResponse>(`/focus/sessions/${id}/finish`, params)
    .then((response) => response.data)
