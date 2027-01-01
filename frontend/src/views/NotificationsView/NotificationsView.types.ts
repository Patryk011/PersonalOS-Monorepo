import type { TAppModule, TSettings } from '@providers/SessionProvider/SessionProvider.types'

export type TNotificationName = keyof TSettings['notifications']

export interface INotificationSetting {
  description: string
  isEmail?: boolean
  isInReminder?: boolean
  label: string
  module?: TAppModule
  name: TNotificationName
}
