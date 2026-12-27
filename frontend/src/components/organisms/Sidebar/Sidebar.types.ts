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

export interface ISidebarMessages {
  messages?: {
    appName?: string
    mainNavigation?: string
    settings?: string
    toggleSidebar?: string
  }
}
