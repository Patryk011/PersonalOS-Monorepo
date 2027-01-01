import { useEffect, useEffectEvent, useState } from 'react'

import { useQuery } from '@tanstack/react-query'

import { toMinutes } from '@utils/toMinutes/toMinutes'

import {
  cancelFocusSession,
  finishFocusSession,
  pauseFocusSession,
  resumeFocusSession,
  startFocusSession,
  updateFocusSession,
} from '@api/focusSessions/focusSessions.api'
import { ignoreConflict } from '@api/ignoreConflict/ignoreConflict'
import { updatePlanItem } from '@api/planItems/planItems.api'
import { updateTask } from '@api/tasks/tasks.api'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'

import { useAlarm } from '../useAlarm/useAlarm'
import { useClock } from '../useClock/useClock'
import { useMusic } from '../useMusic/useMusic'
import { useNow } from '../useNow/useNow'
import { useOptimisticSave } from '../useOptimisticSave/useOptimisticSave'
import type { IFinishedSession, IFocusLink, TFocusSession } from './useFocusTimer.types'
import { findNextLink, loadFocus, toLinkChange, toLinks, toProgress, toTask, toTimer } from './useFocusTimer.utils'

export const useFocusTimer = () => {
  const {
    data,
    isLoadingError: hasFailed,
    refetch: retry,
  } = useQuery({ gcTime: 0, queryFn: loadFocus, queryKey: ['focus-timer'] })
  const { save, unsaved } = useOptimisticSave()
  const { settings } = useSettings()
  const music = useMusic()
  const now = useNow()
  const time = useClock(settings?.timezone)
  const [finished, setFinished] = useState<IFinishedSession>()
  const [chosenLinkId, setChosenLinkId] = useState<string>()

  const session = data?.overview.activeSession

  useAlarm(session, data?.clockOffset)

  const timer = data && settings && toTimer({ ...data, finished, now, workSeconds: settings.focusWorkSeconds })
  const links = data ? toLinks(data) : []
  const nextLink = findNextLink(links, toMinutes(time ?? '00:00'), chosenLinkId)
  const overSessionId = !finished && timer?.remainingSeconds === 0 ? session?.id : undefined

  const send = (request: () => Promise<unknown>) =>
    save({ onSaved: () => setFinished(undefined), request: () => request().catch(ignoreConflict) })

  const start = (kind: TFocusSession['kind'], link?: IFocusLink) =>
    send(() => startFocusSession({ kind, planItemId: link?.planItemId, taskId: link?.taskId }))

  const pause = () => {
    if (!session) {
      return
    }
    music?.pause()
    return send(() => pauseFocusSession({ id: session.id }))
  }

  const resume = () => {
    if (!session) {
      return
    }
    music?.play()
    return send(() => resumeFocusSession({ id: session.id }))
  }

  const finish = (actualSeconds?: number) => {
    if (!session || !timer) {
      return
    }
    music?.pause()
    let ended: TFocusSession | void
    return save({
      onSaved: () =>
        setFinished(
          ended?.kind === 'WORK' ? { isTaskDone: false, number: timer.sessionNumber, session: ended } : undefined,
        ),
      request: async () => {
        ended = await finishFocusSession({ actualSeconds, id: session.id }).catch(ignoreConflict)
      },
    })
  }

  const discardSession = () => {
    if (!session) {
      return
    }
    music?.pause()
    return send(() => cancelFocusSession({ id: session.id }))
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
    return send(() => updateFocusSession({ ...toLinkChange(link), id: session.id }))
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
          worked.taskId && updateTask({ id: worked.taskId, status: isTaskDone ? 'OPEN' : 'DONE' }),
          worked.planItemId && updatePlanItem({ id: worked.planItemId, status: isTaskDone ? 'PLANNED' : 'DONE' }),
        ]),
      show: () => setFinished({ ...finished, isTaskDone: !isTaskDone }),
      undo: () => setFinished(finished),
    })
  }

  const finishOnTime = useEffectEvent(() => finish(session?.plannedSeconds))

  useEffect(() => {
    if (overSessionId) {
      finishOnTime()
    }
  }, [overSessionId])

  return {
    chooseLink,
    discardSession,
    endSession: () => finish(),
    hasFailed,
    links,
    pause,
    progress: data && timer && toProgress({ ...data, timer, workSeconds: settings.focusWorkSeconds }),
    resume,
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
