import type { IMorePage } from './MoreView.types'

export const morePages: ReadonlyArray<IMorePage> = [
  { href: '/meditation', icon: 'flower-2', label: 'Meditation', module: 'MEDITATION', tone: 'meditation' },
  { href: '/fitness/workouts', icon: 'dumbbell', label: 'Fitness', module: 'FITNESS', tone: 'fitness' },
  { icon: 'wallet', label: 'Finance', module: 'FINANCE', tone: 'finance' },
  { icon: 'calendar-check', label: 'Weekly Review' },
  { icon: 'calendar-check', label: 'Monthly Review' },
  { href: '/settings', icon: 'settings', label: 'Settings' },
]
