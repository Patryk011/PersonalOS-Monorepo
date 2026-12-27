'use client'

import { createContext } from 'react'

import { useQuery, useQueryClient } from '@tanstack/react-query'

import { useDocumentTheme } from '@hooks/useDocumentTheme/useDocumentTheme'

import { sessionQuery } from './SessionProvider.consts'
import type { ISession, ISessionContextValue, ISessionProviderProps } from './SessionProvider.types'

export const SessionContext = createContext<ISessionContextValue | null>(null)

export const SessionProvider = ({ children }: ISessionProviderProps) => {
  const queryClient = useQueryClient()
  const { data, isLoadingError: hasFailed, refetch: retry } = useQuery(sessionQuery)

  const update = (change: (session: ISession) => ISession) =>
    queryClient.setQueryData(sessionQuery.queryKey, (current) => current && change(current))

  useDocumentTheme(data?.settings.theme)

  return <SessionContext value={{ data, hasFailed, retry, update }}>{children}</SessionContext>
}
