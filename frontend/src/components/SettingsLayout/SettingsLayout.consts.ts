import type { ILinkListItem } from '@components/LinkList/LinkList.types'

export const settingsPages: ReadonlyArray<ILinkListItem> = [
  { href: '/settings/profile', icon: 'user', label: 'Profile' },
  { icon: 'sliders-horizontal', label: 'Preferences' },
  { icon: 'bell', label: 'Notifications' },
  { icon: 'sun', label: 'Appearance' },
  { icon: 'layout-dashboard', label: 'Modules' },
  { href: '/settings/account', icon: 'log-out', label: 'Account' },
]
