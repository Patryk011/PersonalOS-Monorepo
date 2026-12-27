'use client'

import { createContext, useState } from 'react'

import type { IAlarm, IAlarmContextValue, IAlarmProviderProps } from './AlarmProvider.types'

export const AlarmContext = createContext<IAlarmContextValue | null>(null)

export const AlarmProvider = ({ children }: IAlarmProviderProps) => {
  const [alarm, setAlarm] = useState<IAlarm>()

  return <AlarmContext value={{ alarm, setAlarm }}>{children}</AlarmContext>
}
