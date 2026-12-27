import type { TAppModule } from '@providers/SessionProvider/SessionProvider.types'

import type { TIconName } from '@atoms/Icon/Icon.types'

export interface IBottomNavItem {
  childPath?: string
  href?: string
  icon: TIconName
  isQuickAdd?: boolean
  label: string
  module?: TAppModule
}

export interface IBottomNavMessages {
  messages?: {
    mainNavigation?: string
  }
}
