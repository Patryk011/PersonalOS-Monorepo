import { useState } from 'react'

import { findMessagePermission } from '@hooks/useSessionAlarm/useSessionAlarm.utils'

import { Button } from '@atoms/Button/Button'

import { SettingRow } from '@components/SettingRow/SettingRow'

import { browserMessagesText } from './BrowserMessages.consts'

const descriptions: Record<NotificationPermission, string> = {
  default: browserMessagesText.default,
  denied: browserMessagesText.blocked,
  granted: browserMessagesText.allowed,
}

export const BrowserMessages = () => {
  const [permission, setPermission] = useState(findMessagePermission)

  if (!permission) {
    return null
  }

  const handleAllow = async () => setPermission(await Notification.requestPermission())

  return (
    <SettingRow description={descriptions[permission]} label={browserMessagesText.label}>
      {permission === 'default' && (
        <Button onClick={handleAllow} variant="secondary">
          {browserMessagesText.allow}
        </Button>
      )}
    </SettingRow>
  )
}
