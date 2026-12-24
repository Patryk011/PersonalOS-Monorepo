'use client'

import { createContext } from 'react'

import { useLoad } from '@hooks/useLoad/useLoad'

import type { ISessionContextValue, ISessionProviderProps } from './SessionProvider.types'
import { loadProfile } from './SessionProvider.utils'

export const SessionContext = createContext<ISessionContextValue | null>(null)

export const SessionProvider = ({ children }: ISessionProviderProps) => {
  const { data: profile, hasFailed, retry, setData: setProfile } = useLoad(loadProfile)

  return <SessionContext value={{ hasFailed, profile, retry, setProfile }}>{children}</SessionContext>
}
