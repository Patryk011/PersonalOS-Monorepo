import type { ReactNode } from 'react'

export interface IAlarm {
  endsAt: number
  kind: 'BREAK' | 'WORK'
}

export interface IAlarmContextValue {
  alarm?: IAlarm
  setAlarm: (alarm?: IAlarm) => void
}

export interface IAlarmProviderProps {
  children: ReactNode
}
