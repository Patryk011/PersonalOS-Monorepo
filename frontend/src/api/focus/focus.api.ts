import { axiosInstance } from '@api/axiosInstance/axiosInstance'

import type {
  TGetFocusDailyStatsParams,
  TGetFocusDailyStatsResponse,
  TGetFocusHourlyStatsParams,
  TGetFocusHourlyStatsResponse,
  TGetFocusSummaryParams,
  TGetFocusSummaryResponse,
  TGetFocusTargetsParams,
  TGetFocusTargetsResponse,
  TSaveFocusTargetsParams,
  TSaveFocusTargetsResponse,
} from './focus.api.types'

export const getFocusSummary = (params?: TGetFocusSummaryParams) =>
  axiosInstance.get<TGetFocusSummaryResponse>('/focus/summary', { params }).then((response) => response.data)

export const getFocusDailyStats = (params?: TGetFocusDailyStatsParams) =>
  axiosInstance.get<TGetFocusDailyStatsResponse>('/focus/daily-stats', { params }).then((response) => response.data)

export const getFocusHourlyStats = (params?: TGetFocusHourlyStatsParams) =>
  axiosInstance.get<TGetFocusHourlyStatsResponse>('/focus/hourly-stats', { params }).then((response) => response.data)

export const getFocusTargets = (params?: TGetFocusTargetsParams) =>
  axiosInstance.get<TGetFocusTargetsResponse>('/focus/targets', { params }).then((response) => response.data)

export const saveFocusTargets = (params: TSaveFocusTargetsParams) =>
  axiosInstance.put<TSaveFocusTargetsResponse>('/focus/targets', params).then((response) => response.data)
