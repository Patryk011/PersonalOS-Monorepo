import type { TActiveSession, TDashboard } from '@hooks/api/dashboard/useDashboard/useDashboard.types'

export interface INowCardProps extends Pick<TDashboard, 'clockOffset' | 'timezone' | 'upcoming'> {
  session: TActiveSession
}
