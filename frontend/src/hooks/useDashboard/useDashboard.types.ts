import type { TSchemas } from '@api/api.types'

export type TActiveSession = TSchemas['DashboardActiveSession']

export type TDashboard = TSchemas['DashboardResponse'] & { clockOffset: number }

export type TPriority = TSchemas['DashboardPriorityItem']

export type TTimelineItem = TSchemas['DashboardTimelineItem']
