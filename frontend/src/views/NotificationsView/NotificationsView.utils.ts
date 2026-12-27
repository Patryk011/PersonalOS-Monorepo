import type { TSettings } from '@providers/SessionProvider/SessionProvider.types'

import type { INotificationSetting } from './NotificationsView.types'

export const toNotificationSettings = (
  weekStartsOn: TSettings['weekStartsOn'],
): ReadonlyArray<INotificationSetting> => [
  { description: 'Sound and message', label: 'Focus session ends', module: 'FOCUS', name: 'focusSessionEnds' },
  { description: 'Sound and message', label: 'Break ends', module: 'FOCUS', name: 'breakEnds' },
  {
    description: 'Email at 07:00 and 21:30',
    isEmail: true,
    label: 'Meditation time',
    module: 'MEDITATION',
    name: 'meditationTime',
  },
  { description: 'Email two days before', isEmail: true, label: 'Payment due', module: 'FINANCE', name: 'paymentDue' },
  {
    description: `Email on ${weekStartsOn === 'SUNDAY' ? 'Saturday' : 'Sunday'} at 18:00`,
    isEmail: true,
    label: 'Weekly review is ready',
    name: 'weeklyReviewReady',
  },
]
