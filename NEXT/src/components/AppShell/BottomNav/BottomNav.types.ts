import type { TIconName } from '@ui/Icon/Icon.types'

export interface IBottomNavItem {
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
