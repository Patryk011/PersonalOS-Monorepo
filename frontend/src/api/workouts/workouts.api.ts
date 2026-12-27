import { axiosInstance } from '@api/axiosInstance/axiosInstance'

import type {
  TCreateWorkoutParams,
  TCreateWorkoutResponse,
  TCreateWorkoutSetParams,
  TCreateWorkoutSetResponse,
  TDeleteWorkoutParams,
  TDeleteWorkoutSetParams,
  TDeleteWorkoutSetResponse,
  TFinishWorkoutParams,
  TFinishWorkoutResponse,
  TGetWorkoutParams,
  TGetWorkoutResponse,
  TGetWorkoutsParams,
  TGetWorkoutsResponse,
  TUpdateWorkoutParams,
  TUpdateWorkoutResponse,
  TUpdateWorkoutSetParams,
  TUpdateWorkoutSetResponse,
} from './workouts.api.types'

export const getWorkouts = (params?: TGetWorkoutsParams) =>
  axiosInstance.get<TGetWorkoutsResponse>('/fitness/workouts', { params }).then((response) => response.data)

export const getWorkout = ({ id }: TGetWorkoutParams) =>
  axiosInstance.get<TGetWorkoutResponse>(`/fitness/workouts/${id}`).then((response) => response.data)

export const createWorkout = (params: TCreateWorkoutParams) =>
  axiosInstance.post<TCreateWorkoutResponse>('/fitness/workouts', params).then((response) => response.data)

export const updateWorkout = ({ id, ...params }: TUpdateWorkoutParams) =>
  axiosInstance.patch<TUpdateWorkoutResponse>(`/fitness/workouts/${id}`, params).then((response) => response.data)

export const deleteWorkout = ({ id }: TDeleteWorkoutParams) =>
  axiosInstance.delete(`/fitness/workouts/${id}`).then(() => undefined)

export const finishWorkout = ({ id, ...params }: TFinishWorkoutParams) =>
  axiosInstance.post<TFinishWorkoutResponse>(`/fitness/workouts/${id}/finish`, params).then((response) => response.data)

export const createWorkoutSet = ({ id, ...params }: TCreateWorkoutSetParams) =>
  axiosInstance
    .post<TCreateWorkoutSetResponse>(`/fitness/workouts/${id}/sets`, params)
    .then((response) => response.data)

export const updateWorkoutSet = ({ id, setId, ...params }: TUpdateWorkoutSetParams) =>
  axiosInstance
    .patch<TUpdateWorkoutSetResponse>(`/fitness/workouts/${id}/sets/${setId}`, params)
    .then((response) => response.data)

export const deleteWorkoutSet = ({ id, setId }: TDeleteWorkoutSetParams) =>
  axiosInstance
    .delete<TDeleteWorkoutSetResponse>(`/fitness/workouts/${id}/sets/${setId}`)
    .then((response) => response.data)
