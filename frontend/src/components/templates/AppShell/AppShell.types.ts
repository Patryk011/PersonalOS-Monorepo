import type { ReactNode } from 'react'

export interface IAppShellMessages {
  messages?: {
    skipToContent?: string
  }
}

export interface IAppShellProps extends IAppShellMessages {
  children: ReactNode
}
