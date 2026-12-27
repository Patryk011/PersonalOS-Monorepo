'use client'

import { useEffect, useState } from 'react'

import { QueryClientProvider } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'

import { createQueryClient } from '@api/queryClient/queryClient'

import { subscribeToChanges } from '@hooks/useLoad/useLoad.utils'

import type { IQueryProviderProps } from './QueryProvider.types'

export const QueryProvider = ({ children }: IQueryProviderProps) => {
  const router = useRouter()
  const [queryClient] = useState(() => createQueryClient(() => router.replace('/sign-in')))

  // TODO: remove when every hook uses queries.
  useEffect(
    () => subscribeToChanges(() => queryClient.invalidateQueries({ predicate: ({ meta }) => !meta?.isKept })),
    [queryClient],
  )

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}
