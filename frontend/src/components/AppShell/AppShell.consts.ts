import type { INavModule } from './AppShell.types'

/* oxlint-disable perfectionist/sort-objects -- label first reads like the menu it describes */
export const navModules: ReadonlyArray<INavModule> = [
  {
    label: 'Overview',
    icon: 'layout-dashboard',
    items: [
      { label: 'Dashboard', href: '/dashboard', mobileTitle: 'Today' },
      { label: 'Daily Planner' },
      { label: 'Calendar' },
      { label: 'Weekly Review' },
      { label: 'Monthly Review' },
    ],
  },
  {
    label: 'Focus OS',
    icon: 'timer',
    tone: 'focus',
    items: [
      { label: 'Dashboard' },
      { label: 'Pomodoro' },
      { label: 'Focus Sessions' },
      { label: 'Statistics' },
      { label: 'Progression' },
    ],
  },
  {
    label: 'Meditation OS',
    icon: 'flower-2',
    tone: 'meditation',
    items: [{ label: 'Dashboard' }, { label: 'Session' }, { label: 'History' }],
  },
  {
    label: 'Fitness OS',
    icon: 'dumbbell',
    tone: 'fitness',
    items: [{ label: 'Dashboard' }, { label: 'Workouts' }, { label: 'Training Calendar' }, { label: 'Progress' }],
  },
  {
    label: 'Finance OS',
    icon: 'wallet',
    tone: 'finance',
    items: [
      { label: 'Dashboard' },
      { label: 'Transactions' },
      { label: 'Income' },
      { label: 'Recurring Expenses' },
      { label: 'Budgets' },
      { label: 'Savings Goals' },
      { label: 'Reports' },
    ],
  },
]
/* oxlint-enable perfectionist/sort-objects */
