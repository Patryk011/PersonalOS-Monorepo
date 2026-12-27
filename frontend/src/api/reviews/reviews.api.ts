import { axiosInstance } from '@api/axiosInstance/axiosInstance'

import type {
  TGetMonthlyReviewParams,
  TGetMonthlyReviewResponse,
  TGetWeeklyReviewParams,
  TGetWeeklyReviewResponse,
  TSaveWeeklyReviewParams,
  TSaveWeeklyReviewResponse,
} from './reviews.api.types'

export const getWeeklyReview = (params?: TGetWeeklyReviewParams) =>
  axiosInstance.get<TGetWeeklyReviewResponse>('/weekly-reviews', { params }).then((response) => response.data)

export const saveWeeklyReview = ({ weekStart, ...params }: TSaveWeeklyReviewParams) =>
  axiosInstance.put<TSaveWeeklyReviewResponse>(`/weekly-reviews/${weekStart}`, params).then((response) => response.data)

export const getMonthlyReview = (params?: TGetMonthlyReviewParams) =>
  axiosInstance.get<TGetMonthlyReviewResponse>('/monthly-reviews', { params }).then((response) => response.data)
