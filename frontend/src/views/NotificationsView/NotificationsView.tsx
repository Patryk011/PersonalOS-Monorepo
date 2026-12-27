'use client'

import { useModules } from '@hooks/useModules/useModules'
import { useSettings } from '@hooks/useSettings/useSettings'

import { Switch } from '@atoms/Switch/Switch'
import { Typography } from '@atoms/Typography/Typography'

import { SettingRow } from '@components/SettingRow/SettingRow'
import { UnsavedToast } from '@components/UnsavedToast/UnsavedToast'

import { notificationsText } from './NotificationsView.consts'
import { toNotificationSettings } from './NotificationsView.utils'
import { BrowserMessages } from './sections/BrowserMessages/BrowserMessages'

import styles from './NotificationsView.module.scss'

export const NotificationsView = () => {
  const { isEnabled } = useModules()
  const { saveSetting, settings, unsaved } = useSettings()

  if (!settings) {
    return null
  }

  const { notifications, weekStartsOn } = settings

  return (
    <div className={styles.notifications}>
      <ul>
        {toNotificationSettings(weekStartsOn)
          .filter(({ module }) => isEnabled(module))
          .map(({ description, label, name }) => (
            <SettingRow controlId={name} description={description} key={name} label={label}>
              <Switch
                checked={notifications[name]}
                id={name}
                onChange={(event) => saveSetting('notifications', { ...notifications, [name]: event.target.checked })}
              />
            </SettingRow>
          ))}
        {isEnabled('FOCUS') && (notifications.focusSessionEnds || notifications.breakEnds) && <BrowserMessages />}
      </ul>
      <Typography as="p" tone="secondary" variant="bodyMd">
        {notificationsText.footer}
      </Typography>
      {unsaved && <UnsavedToast onRetry={unsaved.retry} />}
    </div>
  )
}
