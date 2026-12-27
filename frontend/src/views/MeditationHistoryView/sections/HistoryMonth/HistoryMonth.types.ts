import type { TSettings } from '@providers/SessionProvider/SessionProvider.types'

export interface IHistoryMonthProps {
  month: Date
  today: string
  weekStartsOn: TSettings['weekStartsOn']
}
