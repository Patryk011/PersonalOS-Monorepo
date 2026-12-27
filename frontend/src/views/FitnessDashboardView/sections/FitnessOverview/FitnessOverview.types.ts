import type { TSettings } from '@providers/SessionProvider/SessionProvider.types'

export interface IFitnessOverviewProps {
  timeZone: string
  today: Date
  weekStartsOn: TSettings['weekStartsOn']
}
