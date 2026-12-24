'use client'

import { createContext } from 'react'

import { useDocumentTheme } from '@hooks/useDocumentTheme/useDocumentTheme'
import { useLoad } from '@hooks/useLoad/useLoad'

import type { ISessionContextValue, ISessionProviderProps } from './SessionProvider.types'
import { loadSession } from './SessionProvider.utils'

export const SessionContext = createContext<ISessionContextValue | null>(null)

export const SessionProvider = ({ children }: ISessionProviderProps) => {
  const { data, hasFailed, retry, update } = useLoad(loadSession)

  useDocumentTheme(data?.settings.theme)

  return <SessionContext value={{ data, hasFailed, retry, update }}>{children}</SessionContext>
}
