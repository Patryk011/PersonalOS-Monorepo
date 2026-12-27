import type { ILinkListItem } from '@components/LinkList/LinkList.types'

export const settingsPages: ReadonlyArray<ILinkListItem> = [
  { href: '/settings/profile', icon: 'user', label: 'Profile' },
  { href: '/settings/preferences', icon: 'sliders-horizontal', label: 'Preferences' },
  { href: '/settings/notifications', icon: 'bell', label: 'Notifications' },
  { href: '/settings/appearance', icon: 'sun', label: 'Appearance' },
  { href: '/settings/modules', icon: 'layout-dashboard', label: 'Modules' },
  { href: '/settings/account', icon: 'log-out', label: 'Account' },
]
