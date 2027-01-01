import type { IMorePage } from './MoreView.types'

export const morePages: ReadonlyArray<IMorePage> = [
  { href: '/meditation', icon: 'flower-2', label: 'Meditation', module: 'MEDITATION', tone: 'meditation' },
  { href: '/fitness', icon: 'dumbbell', label: 'Fitness', module: 'FITNESS', tone: 'fitness' },
  { href: '/finance', icon: 'wallet', label: 'Finance', module: 'FINANCE', tone: 'finance' },
  { href: '/habits', icon: 'repeat', label: 'Habits' },
  { href: '/weekly-review', icon: 'calendar-check', label: 'Weekly Review' },
  { href: '/monthly-review', icon: 'calendar-check', label: 'Monthly Review' },
  { href: '/settings', icon: 'settings', label: 'Settings' },
]
