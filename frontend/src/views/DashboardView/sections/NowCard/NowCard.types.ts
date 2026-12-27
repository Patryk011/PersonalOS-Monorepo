import type { TActiveSession, TDashboard } from '@hooks/useDashboard/useDashboard.types'

export interface INowCardProps extends Pick<TDashboard, 'clockOffset' | 'timezone' | 'upcoming'> {
  onChange: () => Promise<void>
  session: TActiveSession
}
