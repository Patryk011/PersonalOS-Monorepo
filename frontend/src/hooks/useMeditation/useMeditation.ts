import { useEffect, useEffectEvent, useState } from 'react'

import { useMutation, useQuery } from '@tanstack/react-query'

import { countElapsed } from '@utils/countElapsed/countElapsed'
import { toMinutes } from '@utils/toMinutes/toMinutes'

import { ignoreConflict } from '@api/ignoreConflict/ignoreConflict'
import {
  cancelMeditationSession,
  finishMeditationSession,
  pauseMeditationSession,
  resumeMeditationSession,
  startMeditationSession,
  updateMeditationSession,
} from '@api/meditation/meditation.api'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'

import { useAlarm } from '../useAlarm/useAlarm'
import { useClock } from '../useClock/useClock'
import { useNow } from '../useNow/useNow'
import { useOptimisticSave } from '../useOptimisticSave/useOptimisticSave'
import { longestSeconds, shortestSeconds } from './useMeditation.consts'
import type { IMeditationTimer, TMeditationSession, TTimeOfDay } from './useMeditation.types'
import { findEntry, findNextTime, loadMeditation, toMeditationDays } from './useMeditation.utils'

export const useMeditation = () => {
  const {
    data,
    isLoadingError: hasFailed,
    refetch: retry,
  } = useQuery({ gcTime: 0, queryFn: loadMeditation, queryKey: ['meditation'] })
  const { mutateAsync: changeSession } = useMutation({ mutationFn: updateMeditationSession })
  const { save, unsaved } = useOptimisticSave()
  const { settings } = useSettings()
  const now = useNow()
  const time = useClock(settings?.timezone)
  const [finished, setFinished] = useState<TMeditationSession>()

  useAlarm(data?.alarmSession, data?.clockOffset)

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

  const send = (request: () => Promise<unknown>) =>
    save({ onSaved: () => setFinished(undefined), request: () => request().catch(ignoreConflict) })

  const start = (timeOfDay: TTimeOfDay) => {
    const entry = findEntry(today, timeOfDay)
    return send(() =>
      startMeditationSession({
        planItemId: entry?.kind === 'actual' ? undefined : entry?.planItemId,
        plannedSeconds: toPlannedSeconds(timeOfDay),
        timeOfDay,
      }),
    )
  }

  const change = (request: typeof pauseMeditationSession) => session && send(() => request({ id: session.id }))

  const finish = (actualSeconds?: number) => {
    if (!session) {
      return
    }
    let ended: TMeditationSession | void
    return save({
      onSaved: () => setFinished(ended ?? undefined),
      request: async () => {
        ended = await finishMeditationSession({ actualSeconds, id: session.id }).catch(ignoreConflict)
      },
    })
  }

  const saveNote = async (note: string) => {
    if (finished && note) {
      await changeSession({ id: finished.id, note })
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
    end: () => (elapsedSeconds < shortestSeconds ? change(cancelMeditationSession) : finish()),
    finished,
    hasFailed,
    nextTime: findNextTime(today, toMinutes(time ?? '00:00')),
    overview: data?.overview,
    pause: () => change(pauseMeditationSession),
    resume: () => change(resumeMeditationSession),
    retry,
    saveNote,
    start,
    timer,
    today,
    toPlannedSeconds,
    unsaved,
  }
}
