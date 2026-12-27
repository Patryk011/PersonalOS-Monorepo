import { getDashboard } from '@api/dashboard/dashboard.api'

import type { TDashboard } from './useDashboard.types'

export const loadDashboard = async (): Promise<TDashboard> => {
  const dashboard = await getDashboard()
  return { ...dashboard, clockOffset: Date.parse(dashboard.serverTime) - Date.now() }
}
