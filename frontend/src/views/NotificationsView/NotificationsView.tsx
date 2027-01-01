'use client'

import { hasEmail } from '@utils/hasEmail/hasEmail'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'
import { useDailyReminder } from '@hooks/api/pushSubscriptions/useDailyReminder/useDailyReminder'
import { useModules } from '@hooks/useModules/useModules'

import { Switch } from '@atoms/Switch/Switch'
import { Typography } from '@atoms/Typography/Typography'

import { SettingRow } from '@molecules/SettingRow/SettingRow'
import { UnsavedToast } from '@molecules/UnsavedToast/UnsavedToast'

import { notificationsText } from './NotificationsView.consts'
import { toNotificationSettings } from './NotificationsView.utils'
import { BrowserMessages } from './sections/BrowserMessages/BrowserMessages'
import { DailyReminder } from './sections/DailyReminder/DailyReminder'
import { GongSetting } from './sections/GongSetting/GongSetting'

import styles from './NotificationsView.module.scss'

export const NotificationsView = () => {
  const { isEnabled } = useModules()
  const reminder = useDailyReminder()
  const { saveSetting, settings, unsaved } = useSettings()

  if (!settings) {
    return null
  }

  const { notifications, weekStartsOn } = settings

  return (
    <div className={styles.notifications}>
      <ul>
        {reminder.isAvailable && <DailyReminder reminder={reminder} />}
        {toNotificationSettings(weekStartsOn)
          .filter(
            ({ isEmail, isInReminder, module }) =>
              isEnabled(module) && (hasEmail || !isEmail || (isInReminder && reminder.isOn)),
          )
          .map(({ description, label, name }) => (
            <SettingRow controlId={name} description={description} key={name} label={label}>
              <Switch
                checked={notifications[name]}
                id={name}
                onChange={(event) => saveSetting('notifications', { ...notifications, [name]: event.target.checked })}
              />
            </SettingRow>
          ))}
        {isEnabled('MEDITATION') && <GongSetting />}
        {(isEnabled('MEDITATION') ||
          (isEnabled('FOCUS') && (notifications.focusSessionEnds || notifications.breakEnds))) && (
          <BrowserMessages key={String(reminder.isOn)} />
        )}
      </ul>
      {hasEmail && (
        <Typography as="p" tone="secondary" variant="bodyMd">
          {notificationsText.footer}
        </Typography>
      )}
      {unsaved && <UnsavedToast onRetry={unsaved.retry} />}
    </div>
  )
}
