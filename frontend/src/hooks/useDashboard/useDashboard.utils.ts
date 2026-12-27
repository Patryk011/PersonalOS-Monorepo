import { apiRequest } from '@services/api/apiRequest'

import type { TDashboard } from './useDashboard.types'

export const loadDashboard = async (): Promise<TDashboard> => {
  const dashboard = await apiRequest('get', '/api/v1/dashboard')
  return { ...dashboard, clockOffset: Date.parse(dashboard.serverTime) - Date.now() }
}
