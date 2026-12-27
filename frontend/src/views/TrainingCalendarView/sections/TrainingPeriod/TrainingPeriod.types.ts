import type { TSettings } from '@providers/SessionProvider/SessionProvider.types'

export interface ITrainingPeriodProps {
  from: Date
  today: string
  weekStartsOn: TSettings['weekStartsOn']
}
