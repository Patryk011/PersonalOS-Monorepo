import { axiosInstance } from '@api/axiosInstance/axiosInstance'

import type {
  TCreateDeloadWeekParams,
  TDeleteDeloadWeekParams,
  TGetFitnessSummaryParams,
  TGetFitnessSummaryResponse,
  TGetWeeklyPlanResponse,
  TMovePlannedWorkoutParams,
  TMovePlannedWorkoutResponse,
  TSaveWeeklyPlanParams,
  TSaveWeeklyPlanResponse,
} from './fitness.api.types'

export const getFitnessSummary = (params?: TGetFitnessSummaryParams) =>
  axiosInstance.get<TGetFitnessSummaryResponse>('/fitness/summary', { params }).then((response) => response.data)

export const getWeeklyPlan = () =>
  axiosInstance.get<TGetWeeklyPlanResponse>('/fitness/weekly-plan').then((response) => response.data)

export const saveWeeklyPlan = (params: TSaveWeeklyPlanParams) =>
  axiosInstance.put<TSaveWeeklyPlanResponse>('/fitness/weekly-plan', params).then((response) => response.data)

export const movePlannedWorkout = (params: TMovePlannedWorkoutParams) =>
  axiosInstance.post<TMovePlannedWorkoutResponse>('/fitness/schedule/move', params).then((response) => response.data)

export const createDeloadWeek = (params: TCreateDeloadWeekParams) =>
  axiosInstance.post('/fitness/deload-weeks', params).then(() => undefined)

export const deleteDeloadWeek = ({ weekStartDate }: TDeleteDeloadWeekParams) =>
  axiosInstance.delete(`/fitness/deload-weeks/${weekStartDate}`).then(() => undefined)
