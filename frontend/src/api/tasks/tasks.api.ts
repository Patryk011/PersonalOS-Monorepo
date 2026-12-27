import { axiosInstance } from '@api/axiosInstance/axiosInstance'

import type {
  TCreateTaskParams,
  TCreateTaskResponse,
  TGetTasksParams,
  TGetTasksResponse,
  TUpdateTaskParams,
  TUpdateTaskResponse,
} from './tasks.api.types'

export const getTasks = (params?: TGetTasksParams) =>
  axiosInstance.get<TGetTasksResponse>('/tasks', { params }).then((response) => response.data)

export const createTask = (params: TCreateTaskParams) =>
  axiosInstance.post<TCreateTaskResponse>('/tasks', params).then((response) => response.data)

export const updateTask = ({ id, ...params }: TUpdateTaskParams) =>
  axiosInstance.patch<TUpdateTaskResponse>(`/tasks/${id}`, params).then((response) => response.data)
