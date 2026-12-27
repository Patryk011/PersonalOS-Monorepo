import type { TSettings } from '@providers/SessionProvider/SessionProvider.types'

export interface IAlarmMessage {
  body: string
  setting: keyof TSettings['notifications']
  title: string
}
