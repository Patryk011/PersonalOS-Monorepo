import type { IQuickAction } from './QuickAdd.types'

export const quickAddId = 'quick-add'

export const noticeSeconds = 10

export const quickActions: ReadonlyArray<IQuickAction> = [
  { icon: 'wallet', id: 'expense', label: 'Add expense', module: 'FINANCE', tone: 'finance' },
  { href: '/focus/pomodoro', icon: 'timer', id: 'focus', label: 'Start focus', module: 'FOCUS', tone: 'focus' },
  {
    href: '/meditation/session',
    icon: 'flower-2',
    id: 'meditation',
    label: 'Start meditation',
    module: 'MEDITATION',
    tone: 'meditation',
  },
  {
    href: '/fitness/workouts/log',
    icon: 'dumbbell',
    id: 'workout',
    label: 'Log workout',
    module: 'FITNESS',
    tone: 'fitness',
  },
  { icon: 'list-todo', id: 'task', label: 'Add task' },
]
