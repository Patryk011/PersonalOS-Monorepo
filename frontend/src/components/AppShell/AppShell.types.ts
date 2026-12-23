import type { ReactNode } from 'react'

import type { TIconName, TModuleTone } from '@ui/Icon/Icon.types'

export interface INavItem {
  // Missing until the screen exists; the item then shows as unavailable.
  href?: string
  label: string
  mobileTitle?: string
}

export interface INavModule {
  icon: TIconName
  items: ReadonlyArray<INavItem>
  label: string
  tone?: TModuleTone
}

export interface IAppShellMessages {
  messages?: {
    skipToContent?: string
  }
}

export interface IAppShellProps extends IAppShellMessages {
  children: ReactNode
}
