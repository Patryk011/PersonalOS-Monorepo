import type { IBottomNavItem } from './BottomNav.types'

export const bottomNavItems: ReadonlyArray<IBottomNavItem> = [
  { href: '/dashboard', icon: 'layout-dashboard', label: 'Today' },
  { childPath: '/calendar', href: '/planner', icon: 'calendar-days', label: 'Planner' },
  { icon: 'plus', isQuickAdd: true, label: 'Quick add' },
  { childPath: '/focus', href: '/focus/pomodoro', icon: 'timer', label: 'Focus', module: 'FOCUS' },
  { childPath: '/settings', href: '/more', icon: 'ellipsis', label: 'More' },
]
