import { use, useEffect, useEffectEvent, useState } from 'react'

import { toMinutes } from '@utils/toMinutes/toMinutes'

import { apiRequest } from '@services/api/apiRequest'
import { ignoreConflict } from '@services/api/ignoreConflict'

import { AlarmContext } from '@providers/AlarmProvider/AlarmProvider'

import { useClock } from '../useClock/useClock'
import { useLoad } from '../useLoad/useLoad'
import { useMusic } from '../useMusic/useMusic'
import { useNow } from '../useNow/useNow'
import { useOptimisticSave } from '../useOptimisticSave/useOptimisticSave'
import { useSettings } from '../useSettings/useSettings'
import type { IFinishedSession, IFocusLink, TFocusSession } from './useFocusTimer.types'
import {
  findNextLink,
  loadFocus,
  toAlarm,
  toLinkChange,
  toLinks,
  toProgress,
  toTask,
  toTimer,
} from './useFocusTimer.utils'

export const useFocusTimer = () => {
  const { data, hasFailed, retry, update } = useLoad(loadFocus)
  const { save, unsaved } = useOptimisticSave()
  const { settings } = useSettings()
  const music = useMusic()
  const setAlarm = use(AlarmContext)?.setAlarm
  const now = useNow()
  const time = useClock(settings?.timezone)
  const [finished, setFinished] = useState<IFinishedSession>()
  const [chosenLinkId, setChosenLinkId] = useState<string>()

  const session = data?.overview.activeSession
  const timer = data && settings && toTimer({ ...data, finished, now, workSeconds: settings.focusWorkSeconds })
  const links = data ? toLinks(data) : []
  const nextLink = findNextLink(links, toMinutes(time ?? '00:00'), chosenLinkId)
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

  const start = (kind: TFocusSession['kind'], link?: IFocusLink) =>
    send(async () => {
      await apiRequest('post', '/api/v1/focus/sessions', { kind, planItemId: link?.planItemId, taskId: link?.taskId })
    })

  const change = (action: 'pause' | 'resume') => {
    music?.[action === 'pause' ? 'pause' : 'play']()
    return send(async () => {
      if (session) {
        await apiRequest('post', `/api/v1/focus/sessions/{id}/${action}`, undefined, session.id)
      }
    })
  }

  const finish = (actualSeconds?: number) => {
    music?.pause()
    return send(async () => {
      if (!session || !timer) {
        return
      }
      const ended = await apiRequest('post', '/api/v1/focus/sessions/{id}/finish', { actualSeconds }, session.id)
      return ended.kind === 'WORK' ? { isTaskDone: false, number: timer.sessionNumber, session: ended } : undefined
    })
  }

  const startFocus = () => {
    music?.play()
    return start('WORK', nextLink)
  }

  const chooseLink = (linkId: string) => {
    setChosenLinkId(linkId)
    if (session?.kind !== 'WORK') {
      return
    }
    const link = links.find(({ id }) => id === linkId)
    return send(async () => {
      await apiRequest('patch', '/api/v1/focus/sessions/{id}', toLinkChange(link), session.id)
    })
  }

  const skipBreak = () => (finished ? setFinished(undefined) : finish())

  const toggleTask = () => {
    if (!finished) {
      return
    }
    const { isTaskDone, session: worked } = finished
    return save({
      request: () =>
        Promise.all([
          worked.taskId &&
            apiRequest('patch', '/api/v1/tasks/{id}', { status: isTaskDone ? 'OPEN' : 'DONE' }, worked.taskId),
          worked.planItemId &&
            apiRequest(
              'patch',
              '/api/v1/plan-items/{id}',
              { status: isTaskDone ? 'PLANNED' : 'DONE' },
              worked.planItemId,
            ),
        ]).then(refresh),
      show: () => setFinished({ ...finished, isTaskDone: !isTaskDone }),
      undo: () => setFinished(finished),
    })
  }

  const finishOnTime = useEffectEvent(() => finish(session?.plannedSeconds))

  useEffect(() => {
    if (data) {
      setAlarm?.(toAlarm(data))
    }
  }, [data, setAlarm])

  useEffect(() => {
    if (overSessionId) {
      finishOnTime()
    }
  }, [overSessionId])

  return {
    chooseLink,
    endSession: () => finish(),
    hasFailed,
    links,
    pause: () => change('pause'),
    progress: data && timer && toProgress({ ...data, timer, workSeconds: settings.focusWorkSeconds }),
    resume: () => change('resume'),
    retry,
    skipBreak,
    startBreak: () => start('BREAK'),
    startFocus,
    task: data && toTask({ ...data, finished, links, nextLink }),
    timer,
    toggleTask,
    unsaved,
  }
}
