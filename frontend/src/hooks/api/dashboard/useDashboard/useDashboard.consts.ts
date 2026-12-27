import { queryOptions } from '@tanstack/react-query'

import { loadDashboard } from './useDashboard.utils'

export const dashboardQuery = queryOptions({
  gcTime: 0,
  queryFn: loadDashboard,
  queryKey: ['dashboard'],
  staleTime: 0,
})
