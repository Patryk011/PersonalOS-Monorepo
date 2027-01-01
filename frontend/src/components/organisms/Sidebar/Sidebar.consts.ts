import type { ILinkListItem } from '@molecules/LinkList/LinkList.types'

import type { INavModule } from './Sidebar.types'

export const homeHref = '/dashboard'

export const musicHref = '/focus/pomodoro'

export const navModules: ReadonlyArray<INavModule> = [
  {
    icon: 'layout-dashboard',
    items: [
      { href: homeHref, label: 'Dashboard', mobileTitle: 'Today' },
      { href: '/planner', label: 'Daily Planner' },
      { href: '/habits', label: 'Habits' },
      { href: '/calendar', label: 'Calendar' },
      { href: '/weekly-review', label: 'Weekly Review' },
      { href: '/monthly-review', label: 'Monthly Review' },
    ],
    label: 'Overview',
  },
  {
    icon: 'timer',
    items: [
      { href: '/focus', label: 'Dashboard', mobileTitle: 'Focus OS' },
      { href: musicHref, label: 'Pomodoro' },
      { href: '/focus/sessions', label: 'Focus Sessions' },
      { href: '/focus/statistics', label: 'Statistics' },
      { href: '/focus/progression', label: 'Progression' },
    ],
    label: 'Focus OS',
    module: 'FOCUS',
    tone: 'focus',
  },
  {
    icon: 'flower-2',
    items: [
      { href: '/meditation', label: 'Dashboard', mobileTitle: 'Meditation OS' },
      { href: '/meditation/session', label: 'Session' },
      { href: '/meditation/history', label: 'History' },
    ],
    label: 'Meditation OS',
    module: 'MEDITATION',
    tone: 'meditation',
  },
  {
    icon: 'dumbbell',
    items: [
      { href: '/fitness', label: 'Dashboard', mobileTitle: 'Fitness OS' },
      {
        href: '/fitness/workouts',
        label: 'Workouts',
        subpage: { href: '/fitness/workouts/log', mobileTitle: 'Log workout' },
      },
      { href: '/fitness/calendar', label: 'Training Calendar' },
      { href: '/fitness/progress', label: 'Progress' },
    ],
    label: 'Fitness OS',
    module: 'FITNESS',
    tone: 'fitness',
  },
  {
    icon: 'wallet',
    items: [
      { href: '/finance', label: 'Dashboard', mobileTitle: 'Finance OS' },
      { href: '/finance/transactions', label: 'Transactions' },
      { href: '/finance/income', label: 'Income' },
      { href: '/finance/recurring', label: 'Recurring Expenses' },
      { href: '/finance/budgets', label: 'Budgets' },
      { href: '/finance/savings', label: 'Savings Goals' },
      { href: '/finance/reports', label: 'Reports' },
    ],
    label: 'Finance OS',
    module: 'FINANCE',
    tone: 'finance',
  },
]

export const settingsPages: ReadonlyArray<ILinkListItem> = [
  { href: '/settings/profile', icon: 'user', label: 'Profile' },
  { href: '/settings/preferences', icon: 'sliders-horizontal', label: 'Preferences' },
  { href: '/settings/notifications', icon: 'bell', label: 'Notifications' },
  { href: '/settings/appearance', icon: 'sun', label: 'Appearance' },
  { href: '/settings/modules', icon: 'layout-dashboard', label: 'Modules' },
  { href: '/settings/account', icon: 'log-out', label: 'Account' },
]
