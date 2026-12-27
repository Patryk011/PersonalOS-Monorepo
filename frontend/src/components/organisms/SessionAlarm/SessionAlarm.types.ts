import type { sessionAlarmMessages } from './SessionAlarm.messages'

export interface ISessionAlarmProps {
  messages?: Partial<typeof sessionAlarmMessages>
}
