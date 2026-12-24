import type { ILinkListItem } from '@components/LinkList/LinkList.types'

export const morePages: ReadonlyArray<ILinkListItem> = [
  { icon: 'flower-2', label: 'Meditation', tone: 'meditation' },
  { icon: 'dumbbell', label: 'Fitness', tone: 'fitness' },
  { icon: 'wallet', label: 'Finance', tone: 'finance' },
  { icon: 'calendar-check', label: 'Weekly Review' },
  { icon: 'calendar-check', label: 'Monthly Review' },
  { href: '/settings', icon: 'settings', label: 'Settings' },
]
