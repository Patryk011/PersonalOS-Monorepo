import type { TSettings } from '@providers/SessionProvider/SessionProvider.types'

export interface IWorkoutJournalProps {
  timeZone: string
  today: Date
  weekStartsOn: TSettings['weekStartsOn']
}
