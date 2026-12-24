import type { ReactNode } from 'react'

import type { TSchemas } from '@services/api/api.types'

export interface ISessionContextValue {
  hasFailed?: boolean
  profile?: TSchemas['UserProfileResponse']
  retry: () => void
}

export interface ISessionProviderProps {
  children: ReactNode
}
