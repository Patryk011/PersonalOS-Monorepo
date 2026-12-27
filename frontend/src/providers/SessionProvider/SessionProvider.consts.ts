import { queryOptions } from '@tanstack/react-query'

import { loadSession } from './SessionProvider.utils'

export const sessionQuery = queryOptions({
  gcTime: 0,
  meta: { isKept: true },
  queryFn: loadSession,
  queryKey: ['session'],
})
