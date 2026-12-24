import type { IBottomNavItem } from './BottomNav.types'

export const bottomNavItems: ReadonlyArray<IBottomNavItem> = [
  { href: '/dashboard', icon: 'layout-dashboard', label: 'Today' },
  { icon: 'calendar-days', label: 'Planner' },
  { icon: 'plus', isQuickAdd: true, label: 'Quick add' },
  { icon: 'timer', label: 'Focus' },
  { childPath: '/settings', href: '/more', icon: 'ellipsis', label: 'More' },
]
