import { hasEmail } from '@utils/hasEmail/hasEmail'

import type { TSettings } from '@providers/SessionProvider/SessionProvider.types'

import type { INotificationSetting } from './NotificationsView.types'

export const toNotificationSettings = (
  weekStartsOn: TSettings['weekStartsOn'],
): ReadonlyArray<INotificationSetting> => {
  const lastDay = weekStartsOn === 'SUNDAY' ? 'Saturday' : 'Sunday'
  return [
    { description: 'Sound and message', label: 'Focus session ends', module: 'FOCUS', name: 'focusSessionEnds' },
    { description: 'Sound and message', label: 'Break ends', module: 'FOCUS', name: 'breakEnds' },
    {
      description: 'Email at 07:00 and 21:30',
      isEmail: true,
      label: 'Meditation time',
      module: 'MEDITATION',
      name: 'meditationTime',
    },
    {
      description: hasEmail ? 'Email two days before' : 'In the daily reminder, two days before',
      isEmail: true,
      isInReminder: true,
      label: 'Payment due',
      module: 'FINANCE',
      name: 'paymentDue',
    },
    {
      description: hasEmail ? `Email on ${lastDay} at 18:00` : `In the daily reminder on ${lastDay}`,
      isEmail: true,
      isInReminder: true,
      label: 'Weekly review is ready',
      name: 'weeklyReviewReady',
    },
  ]
}
