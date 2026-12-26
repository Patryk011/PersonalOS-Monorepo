import { useEffect, useEffectEvent, useState } from 'react'

import { apiRequest } from '@services/api/apiRequest'

import { useLoad } from '../useLoad/useLoad'
import { useNow } from '../useNow/useNow'
import { useOptimisticSave } from '../useOptimisticSave/useOptimisticSave'
import { useSettings } from '../useSettings/useSettings'
import type { IFinishedSession, TFocusSession } from './useFocusTimer.types'
import { ignoreConflict, loadFocus, toTimer } from './useFocusTimer.utils'

export const useFocusTimer = () => {
  const { data, hasFailed, retry, update } = useLoad(loadFocus)
  const { save, unsaved } = useOptimisticSave()
  const { settings } = useSettings()
  const now = useNow()
  const [finished, setFinished] = useState<IFinishedSession>()

  const session = data?.overview.activeSession
  const timer = data && settings && toTimer({ ...data, finished, now, workSeconds: settings.focusWorkSeconds })
  const overSessionId = !finished && timer?.remainingSeconds === 0 ? session?.id : undefined

  const refresh = () => loadFocus().then((next) => update(() => next), retry)

  const send = (request: () => Promise<IFinishedSession | void>) =>
    save({
      request: async () => {
        const nextFinished = await request().catch(ignoreConflict)
        await refresh()
        setFinished(nextFinished ?? undefined)
      },
      show: () => undefined,
      undo: refresh,
    })

  const start = (kind: TFocusSession['kind']) =>
    send(async () => {
      await apiRequest('post', '/api/v1/focus/sessions', { kind })
    })

  const change = (action: 'pause' | 'resume') =>
    send(async () => {
      if (session) {
        await apiRequest('post', `/api/v1/focus/sessions/{id}/${action}`, undefined, session.id)
      }
    })

  const finish = (actualSeconds?: number) =>
    send(async () => {
      if (!session || !timer) {
        return
      }
      const ended = await apiRequest('post', '/api/v1/focus/sessions/{id}/finish', { actualSeconds }, session.id)
      return ended.kind === 'WORK' ? { number: timer.sessionNumber, session: ended } : undefined
    })

  const skipBreak = () => (finished ? setFinished(undefined) : finish())

  const finishOnTime = useEffectEvent(() => finish(session?.plannedSeconds))

  useEffect(() => {
    if (overSessionId) {
      finishOnTime()
    }
  }, [overSessionId])

  return {
    endSession: () => finish(),
    hasFailed,
    pause: () => change('pause'),
    resume: () => change('resume'),
    retry,
    skipBreak,
    startBreak: () => start('BREAK'),
    startFocus: () => start('WORK'),
    timer,
    unsaved,
  }
}
