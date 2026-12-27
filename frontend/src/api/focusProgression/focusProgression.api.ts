import { axiosInstance } from '@api/axiosInstance/axiosInstance'

import type {
  TAcceptFocusSuggestionParams,
  TAcceptFocusSuggestionResponse,
  TDismissFocusSuggestionParams,
  TGetFocusProgressionResponse,
  TPlanFocusDeloadWeekParams,
  TPlanFocusDeloadWeekResponse,
} from './focusProgression.api.types'

export const getFocusProgression = () =>
  axiosInstance.get<TGetFocusProgressionResponse>('/focus/progression').then((response) => response.data)

export const acceptFocusSuggestion = ({ id }: TAcceptFocusSuggestionParams) =>
  axiosInstance
    .post<TAcceptFocusSuggestionResponse>(`/focus/progression/suggestions/${id}/accept`)
    .then((response) => response.data)

export const dismissFocusSuggestion = ({ id }: TDismissFocusSuggestionParams) =>
  axiosInstance.post(`/focus/progression/suggestions/${id}/dismiss`).then(() => undefined)

export const planFocusDeloadWeek = (params: TPlanFocusDeloadWeekParams) =>
  axiosInstance
    .put<TPlanFocusDeloadWeekResponse>('/focus/progression/deload-week', params)
    .then((response) => response.data)
