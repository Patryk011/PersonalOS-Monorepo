import { useEffect, useEffectEvent } from 'react'

import { countElapsed } from '@utils/countElapsed/countElapsed'

import { ignoreConflict } from '@api/ignoreConflict/ignoreConflict'

import { apiRequest } from '@services/api/apiRequest'

import type { TActiveSession } from '../useDashboard/useDashboard.types'
import { useMusic } from '../useMusic/useMusic'
import { useNow } from '../useNow/useNow'
import { useOptimisticSave } from '../useOptimisticSave/useOptimisticSave'

export const useActiveSession = (session: TActiveSession, clockOffset: number, refresh: () => Promise<void>) => {
  const music = useMusic()
  const { save, unsaved } = useOptimisticSave()
  const serverNow = useNow() + clockOffset

  const elapsedSeconds = countElapsed(session, serverNow)
  const remainingSeconds = session.plannedSeconds - elapsedSeconds
  const isFocusOver = session.kind !== 'MEDITATION' && remainingSeconds === 0

  const send = (request: () => Promise<unknown>) =>
    save({
      request: async () => {
        await request().catch(ignoreConflict)
        await refresh()
      },
      show: () => undefined,
      undo: refresh,
    })

  const change = (action: 'pause' | 'resume') => {
    music?.[action === 'pause' ? 'pause' : 'play']()
    return send(() => apiRequest('post', `/api/v1/focus/sessions/{id}/${action}`, undefined, session.id))
  }

  const finish = (actualSeconds?: number) => {
    music?.pause()
    return send(() => apiRequest('post', '/api/v1/focus/sessions/{id}/finish', { actualSeconds }, session.id))
  }

  const finishOnTime = useEffectEvent(() => finish(session.plannedSeconds))

  useEffect(() => {
    if (isFocusOver) {
      finishOnTime()
    }
  }, [isFocusOver])

  return {
    elapsedSeconds,
    endsAt: serverNow + remainingSeconds * 1000,
    endSession: () => finish(),
    pause: () => change('pause'),
    remainingSeconds,
    resume: () => change('resume'),
    unsaved,
  }
}
