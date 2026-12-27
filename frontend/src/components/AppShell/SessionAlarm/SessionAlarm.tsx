'use client'

import { useSessionAlarm } from '@hooks/useSessionAlarm/useSessionAlarm'

import { Toast } from '@components/Toast/Toast'

import { sessionAlarmMessages } from './SessionAlarm.messages'
import type { ISessionAlarmProps } from './SessionAlarm.types'

export const SessionAlarm = ({ messages }: ISessionAlarmProps) => {
  const { notice, openTimer } = useSessionAlarm()

  const text = { ...sessionAlarmMessages, ...messages }

  return (
    notice && (
      <Toast actionLabel={text.openTimer} icon="timer" onAction={openTimer}>
        {`${notice.title}. ${notice.body}`}
      </Toast>
    )
  )
}
