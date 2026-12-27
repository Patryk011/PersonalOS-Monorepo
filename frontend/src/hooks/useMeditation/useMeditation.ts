import { useEffect, useEffectEvent, useState } from 'react'

import { countElapsed } from '@utils/countElapsed/countElapsed'
import { toMinutes } from '@utils/toMinutes/toMinutes'

import { ignoreConflict } from '@api/ignoreConflict/ignoreConflict'

import { apiRequest } from '@services/api/apiRequest'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'

import { useClock } from '../useClock/useClock'
import { useLoad } from '../useLoad/useLoad'
import { useNow } from '../useNow/useNow'
import { useOptimisticSave } from '../useOptimisticSave/useOptimisticSave'
import { longestSeconds, shortestSeconds } from './useMeditation.consts'
import type { IMeditationTimer, TMeditationSession, TTimeOfDay } from './useMeditation.types'
import { findEntry, findNextTime, loadMeditation, toMeditationDays } from './useMeditation.utils'

export const useMeditation = () => {
  const { data, hasFailed, retry, update } = useLoad(loadMeditation)
  const { save, unsaved } = useOptimisticSave()
  const { settings } = useSettings()
  const now = useNow()
  const time = useClock(settings?.timezone)
  const [finished, setFinished] = useState<TMeditationSession>()

  const session = data?.overview.activeSession
  const elapsedSeconds = session ? countElapsed(session, now + data.clockOffset) : 0
  const overSessionId = session && elapsedSeconds === session.plannedSeconds ? session.id : undefined
  const days = data && settings && toMeditationDays(data, settings.timezone)
  const today = days?.find(({ date }) => date === data?.overview.date)?.entries ?? []
  const timer: IMeditationTimer | undefined = session
    ? {
        isPaused: session.status === 'PAUSED',
        remainingSeconds: session.plannedSeconds - elapsedSeconds,
        timeOfDay: session.timeOfDay,
      }
    : undefined

  const toPlannedSeconds = (timeOfDay: TTimeOfDay) => {
    const entry = findEntry(today, timeOfDay)
    const seconds = entry?.kind === 'planned' ? entry.plannedSeconds : settings?.meditationDurationSeconds
    return Math.min(seconds ?? 0, longestSeconds)
  }

  const refresh = () => loadMeditation().then((next) => update(() => next), retry)

  const send = (request: () => Promise<TMeditationSession | void>) =>
    save({
      request: async () => {
        const nextFinished = await request().catch(ignoreConflict)
        await refresh()
        setFinished(nextFinished ?? undefined)
      },
      show: () => undefined,
      undo: refresh,
    })

  const start = (timeOfDay: TTimeOfDay) =>
    send(async () => {
      const entry = findEntry(today, timeOfDay)
      await apiRequest('post', '/api/v1/meditation/sessions', {
        planItemId: entry?.kind === 'actual' ? undefined : entry?.planItemId,
        plannedSeconds: toPlannedSeconds(timeOfDay),
        timeOfDay,
      })
    })

  const change = (action: 'cancel' | 'pause' | 'resume') =>
    send(async () => {
      if (session) {
        await apiRequest('post', `/api/v1/meditation/sessions/{id}/${action}`, undefined, session.id)
      }
    })

  const finish = (actualSeconds?: number) =>
    send(async () => {
      if (session) {
        return apiRequest('post', '/api/v1/meditation/sessions/{id}/finish', { actualSeconds }, session.id)
      }
    })

  const saveNote = async (note: string) => {
    if (finished && note) {
      await apiRequest('patch', '/api/v1/meditation/sessions/{id}', { note }, finished.id)
    }
    setFinished(undefined)
  }

  const finishOnTime = useEffectEvent(() => finish(session?.plannedSeconds))

  useEffect(() => {
    if (overSessionId) {
      finishOnTime()
    }
  }, [overSessionId])

  return {
    days,
    end: () => (elapsedSeconds < shortestSeconds ? change('cancel') : finish()),
    finished,
    hasFailed,
    nextTime: findNextTime(today, toMinutes(time ?? '00:00')),
    overview: data?.overview,
    pause: () => change('pause'),
    resume: () => change('resume'),
    retry,
    saveNote,
    start,
    timer,
    today,
    toPlannedSeconds,
    unsaved,
  }
}
