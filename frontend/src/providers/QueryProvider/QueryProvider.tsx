'use client'

import { useState } from 'react'

import { QueryClientProvider } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'

import { createQueryClient } from '@api/queryClient/queryClient'

import type { IQueryProviderProps } from './QueryProvider.types'

export const QueryProvider = ({ children }: IQueryProviderProps) => {
  const router = useRouter()
  const [queryClient] = useState(() => createQueryClient(() => router.replace('/sign-in')))

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}
