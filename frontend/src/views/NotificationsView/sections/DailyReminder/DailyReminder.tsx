import { Switch } from '@atoms/Switch/Switch'

import { SettingRow } from '@molecules/SettingRow/SettingRow'

import { dailyReminderText } from './DailyReminder.consts'
import type { IDailyReminderProps } from './DailyReminder.types'
import { toReminderText } from './DailyReminder.utils'

export const DailyReminder = ({ reminder }: IDailyReminderProps) => {
  const { isOn, isSaving, isSupported, setReminder } = reminder

  return (
    <SettingRow controlId="dailyReminder" description={toReminderText(reminder)} label={dailyReminderText.label}>
      <Switch
        checked={isOn}
        disabled={!isSupported || isSaving}
        id="dailyReminder"
        onChange={(event) => setReminder(event.target.checked)}
      />
    </SettingRow>
  )
}
