import { axiosInstance } from '@api/axiosInstance/axiosInstance'

import type {
  TCreateExerciseParams,
  TCreateExerciseResponse,
  TGetExerciseProgressParams,
  TGetExerciseProgressResponse,
  TGetExercisesResponse,
  TGetLastSetsParams,
  TGetLastSetsResponse,
} from './exercises.api.types'

export const getExercises = () =>
  axiosInstance.get<TGetExercisesResponse>('/fitness/exercises').then((response) => response.data)

export const createExercise = (params: TCreateExerciseParams) =>
  axiosInstance.post<TCreateExerciseResponse>('/fitness/exercises', params).then((response) => response.data)

export const getExerciseProgress = ({ id, ...params }: TGetExerciseProgressParams) =>
  axiosInstance
    .get<TGetExerciseProgressResponse>(`/fitness/exercises/${id}/progress`, { params })
    .then((response) => response.data)

export const getLastSets = ({ id }: TGetLastSetsParams) =>
  axiosInstance.get<TGetLastSetsResponse>(`/fitness/exercises/${id}/last-sets`).then((response) => response.data)
