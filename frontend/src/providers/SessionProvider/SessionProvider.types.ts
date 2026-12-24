import type { ReactNode } from 'react'

import type { TSchemas } from '@services/api/api.types'

export type TAppModule = TSchemas['AppModule']

export type TProfile = TSchemas['UserProfileResponse']

export type TSettings = TSchemas['UserSettingsResponse']

export interface ISession {
  profile: TProfile
  settings: TSettings
}

export interface ISessionContextValue {
  data?: ISession
  hasFailed?: boolean
  retry: () => void
  update: (change: (session: ISession) => ISession) => void
}

export interface ISessionProviderProps {
  children: ReactNode
}
