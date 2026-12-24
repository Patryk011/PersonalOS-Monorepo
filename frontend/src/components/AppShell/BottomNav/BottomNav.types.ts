import type { TIconName } from '@ui/Icon/Icon.types'

export interface IBottomNavItem {
  childPath?: string
  href?: string
  icon: TIconName
  isQuickAdd?: boolean
  label: string
}

export interface IBottomNavMessages {
  messages?: {
    mainNavigation?: string
  }
}
