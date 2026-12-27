import type { Dispatch, ReactNode, SetStateAction } from 'react'

export interface IAlarm {
  endsAt: number
  kind: 'BREAK' | 'MEDITATION' | 'WORK'
}

export interface IAlarmContextValue {
  alarm?: IAlarm
  setAlarm: Dispatch<SetStateAction<IAlarm | undefined>>
}

export interface IAlarmProviderProps {
  children: ReactNode
}
