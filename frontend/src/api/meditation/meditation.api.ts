import { axiosInstance } from '@api/axiosInstance/axiosInstance'

import type {
  TCancelMeditationSessionParams,
  TCancelMeditationSessionResponse,
  TFinishMeditationSessionParams,
  TFinishMeditationSessionResponse,
  TGetMeditationSessionsParams,
  TGetMeditationSessionsResponse,
  TGetMeditationSummaryParams,
  TGetMeditationSummaryResponse,
  TPauseMeditationSessionParams,
  TPauseMeditationSessionResponse,
  TResumeMeditationSessionParams,
  TResumeMeditationSessionResponse,
  TStartMeditationSessionParams,
  TStartMeditationSessionResponse,
  TUpdateMeditationSessionParams,
  TUpdateMeditationSessionResponse,
} from './meditation.api.types'

export const getMeditationSummary = (params?: TGetMeditationSummaryParams) =>
  axiosInstance.get<TGetMeditationSummaryResponse>('/meditation/summary', { params }).then((response) => response.data)

export const getMeditationSessions = (params?: TGetMeditationSessionsParams) =>
  axiosInstance
    .get<TGetMeditationSessionsResponse>('/meditation/sessions', { params })
    .then((response) => response.data)

export const startMeditationSession = (params: TStartMeditationSessionParams) =>
  axiosInstance.post<TStartMeditationSessionResponse>('/meditation/sessions', params).then((response) => response.data)

export const updateMeditationSession = ({ id, ...params }: TUpdateMeditationSessionParams) =>
  axiosInstance
    .patch<TUpdateMeditationSessionResponse>(`/meditation/sessions/${id}`, params)
    .then((response) => response.data)

export const pauseMeditationSession = ({ id }: TPauseMeditationSessionParams) =>
  axiosInstance
    .post<TPauseMeditationSessionResponse>(`/meditation/sessions/${id}/pause`)
    .then((response) => response.data)

export const resumeMeditationSession = ({ id }: TResumeMeditationSessionParams) =>
  axiosInstance
    .post<TResumeMeditationSessionResponse>(`/meditation/sessions/${id}/resume`)
    .then((response) => response.data)

export const cancelMeditationSession = ({ id }: TCancelMeditationSessionParams) =>
  axiosInstance
    .post<TCancelMeditationSessionResponse>(`/meditation/sessions/${id}/cancel`)
    .then((response) => response.data)

export const finishMeditationSession = ({ id, ...params }: TFinishMeditationSessionParams) =>
  axiosInstance
    .post<TFinishMeditationSessionResponse>(`/meditation/sessions/${id}/finish`, params)
    .then((response) => response.data)
