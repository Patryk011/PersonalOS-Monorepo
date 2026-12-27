import type { ReactNode } from 'react'

export interface ISettingsLayoutMessages {
  messages?: {
    settings?: string
  }
}

export interface ISettingsLayoutProps extends ISettingsLayoutMessages {
  children: ReactNode
}
