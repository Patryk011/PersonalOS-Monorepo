import { use, useEffect, useEffectEvent } from 'react'

import { usePathname, useRouter } from 'next/navigation'

import { AlarmContext } from '@providers/AlarmProvider/AlarmProvider'
import type { IAlarm } from '@providers/AlarmProvider/AlarmProvider.types'

import { useSettings } from '../useSettings/useSettings'
import { useTemporary } from '../useTemporary/useTemporary'
import { alarmMessages, noticeSeconds, timerPath } from './useSessionAlarm.consts'
import type { IAlarmMessage } from './useSessionAlarm.types'
import { playChime, showBrowserMessage } from './useSessionAlarm.utils'

export const useSessionAlarm = () => {
  const alarm = use(AlarmContext)?.alarm
  const pathname = usePathname()
  const router = useRouter()
  const { settings } = useSettings()
  const [notice, setNotice] = useTemporary<IAlarmMessage>(noticeSeconds)

  const ring = useEffectEvent(({ kind }: IAlarm) => {
    const message = alarmMessages[kind]
    if (!settings?.notifications[message.setting]) {
      return
    }
    playChime()
    showBrowserMessage(message)
    setNotice(message)
  })

  useEffect(() => {
    const delay = alarm ? alarm.endsAt - Date.now() : 0
    if (!alarm || delay <= 0) {
      return
    }
    const timer = setTimeout(() => ring(alarm), delay)
    return () => clearTimeout(timer)
  }, [alarm])

  const openTimer = () => {
    setNotice(undefined)
    router.push(timerPath)
  }

  return { notice: pathname === timerPath ? undefined : notice, openTimer }
}
