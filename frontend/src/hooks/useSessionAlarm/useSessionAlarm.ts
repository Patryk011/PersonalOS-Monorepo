import { use, useEffect, useEffectEvent } from 'react'

import { useQueryClient } from '@tanstack/react-query'
import { usePathname, useRouter } from 'next/navigation'

import { dashboardQuery } from '@hooks/api/dashboard/useDashboard/useDashboard.consts'
import { useSettings } from '@hooks/api/me/useSettings/useSettings'

import { AlarmContext } from '@providers/AlarmProvider/AlarmProvider'
import type { IAlarm } from '@providers/AlarmProvider/AlarmProvider.types'

import { toAlarm } from '../useAlarm/useAlarm.utils'
import { useTemporary } from '../useTemporary/useTemporary'
import { alarmMessages, noticeSeconds } from './useSessionAlarm.consts'
import type { IAlarmMessage } from './useSessionAlarm.types'
import { isAlarmOn, playNotes, showBrowserMessage, unlockSound } from './useSessionAlarm.utils'

export const useSessionAlarm = () => {
  const { alarm, setAlarm } = use(AlarmContext) ?? {}
  const pathname = usePathname()
  const queryClient = useQueryClient()
  const router = useRouter()
  const { settings } = useSettings()
  const [notice, setNotice] = useTemporary<IAlarmMessage>(noticeSeconds)

  const ring = useEffectEvent(({ endsAt, kind }: IAlarm) => {
    const message = alarmMessages[kind]
    if (!settings || !isAlarmOn(kind, settings.notifications)) {
      return
    }
    playNotes(message.notes, endsAt).catch(() => undefined)
    showBrowserMessage(message)
    setNotice(message)
  })

  useEffect(() => {
    document.addEventListener('click', unlockSound, { once: true })
    return () => document.removeEventListener('click', unlockSound)
  }, [])

  useEffect(() => {
    if (!setAlarm) {
      return
    }
    queryClient.fetchQuery(dashboardQuery).then(
      ({ activeSession, clockOffset }) => setAlarm((current) => current ?? toAlarm(activeSession, clockOffset)),
      () => undefined,
    )
  }, [queryClient, setAlarm])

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
    if (notice) {
      router.push(notice.path)
    }
  }

  return { notice: pathname === notice?.path ? undefined : notice, openTimer }
}
