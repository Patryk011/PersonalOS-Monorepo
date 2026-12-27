import { axiosInstance } from '@api/axiosInstance/axiosInstance'

import type { TGetDashboardParams, TGetDashboardResponse } from './dashboard.api.types'

export const getDashboard = (params?: TGetDashboardParams) =>
  axiosInstance.get<TGetDashboardResponse>('/dashboard', { params }).then((response) => response.data)
