import { findMessagePermission } from '@hooks/useSessionAlarm/useSessionAlarm.utils'

import { dailyReminderText } from './DailyReminder.consts'
import type { IDailyReminderProps } from './DailyReminder.types'

export const toReminderText = ({ hasFailed, isSupported }: IDailyReminderProps['reminder']) => {
  if (!isSupported) {
    return dailyReminderText.unsupported
  }
  if (findMessagePermission() === 'denied') {
    return dailyReminderText.blocked
  }
  return hasFailed ? dailyReminderText.failed : dailyReminderText.description
}
