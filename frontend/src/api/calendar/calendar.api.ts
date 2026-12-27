import { axiosInstance } from '@api/axiosInstance/axiosInstance'

import type { TGetCalendarParams, TGetCalendarResponse } from './calendar.api.types'

export const getCalendar = (params: TGetCalendarParams) =>
  axiosInstance.get<TGetCalendarResponse>('/calendar', { params }).then((response) => response.data)
