import type { TSettings } from '@providers/SessionProvider/SessionProvider.types'

export interface IHabitsProps {
  today: Date
  weekStartsOn: TSettings['weekStartsOn']
}

export type THabitsDialog = 'add' | 'delete' | 'edit'
