import { axiosInstance } from '@api/axiosInstance/axiosInstance'

import type {
  TClearHabitDayParams,
  TClearHabitDayResponse,
  TCreateHabitParams,
  TCreateHabitResponse,
  TDeleteHabitParams,
  TGetHabitsParams,
  TGetHabitsResponse,
  TSetHabitDayParams,
  TSetHabitDayResponse,
  TUpdateHabitParams,
  TUpdateHabitResponse,
} from './habits.api.types'

export const getHabits = (params: TGetHabitsParams) =>
  axiosInstance.get<TGetHabitsResponse>('/habits', { params }).then((response) => response.data)

export const createHabit = (params: TCreateHabitParams) =>
  axiosInstance.post<TCreateHabitResponse>('/habits', params).then((response) => response.data)

export const updateHabit = ({ id, ...params }: TUpdateHabitParams) =>
  axiosInstance.put<TUpdateHabitResponse>(`/habits/${id}`, params).then((response) => response.data)

export const deleteHabit = ({ id }: TDeleteHabitParams) => axiosInstance.delete(`/habits/${id}`).then(() => undefined)

export const setHabitDay = ({ date, id, ...params }: TSetHabitDayParams) =>
  axiosInstance.put<TSetHabitDayResponse>(`/habits/${id}/days/${date}`, params).then((response) => response.data)

export const clearHabitDay = ({ date, id }: TClearHabitDayParams) =>
  axiosInstance.delete<TClearHabitDayResponse>(`/habits/${id}/days/${date}`).then((response) => response.data)
