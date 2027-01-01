import type { useDailyReminder } from '@hooks/api/pushSubscriptions/useDailyReminder/useDailyReminder'

export interface IDailyReminderProps {
  reminder: ReturnType<typeof useDailyReminder>
}
