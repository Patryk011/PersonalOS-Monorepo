import type { ReactNode } from 'react'

import type { TAppModule } from '@providers/SessionProvider/SessionProvider.types'

import type { TIconName, TModuleTone } from '@atoms/Icon/Icon.types'

export interface INavItem {
  href?: string
  label: string
  mobileTitle?: string
  subpage?: { href: string; mobileTitle: string }
}

export interface INavModule {
  icon: TIconName
  items: ReadonlyArray<INavItem>
  label: string
  module?: TAppModule
  tone?: TModuleTone
}

export interface IPage {
  backHref?: string
  mobileTitle?: string
  title: string
}

export interface IAppShellMessages {
  messages?: {
    skipToContent?: string
  }
}

export interface IAppShellProps extends IAppShellMessages {
  children: ReactNode
}
