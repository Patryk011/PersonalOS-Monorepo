import type { TSchemas } from '@services/api/api.types'

export type TActiveSession = TSchemas['DashboardActiveSession']

export type TDashboard = TSchemas['DashboardResponse'] & { clockOffset: number }

export type TPriority = TSchemas['DashboardPriorityItem']

export type TTimelineItem = TSchemas['DashboardTimelineItem']
