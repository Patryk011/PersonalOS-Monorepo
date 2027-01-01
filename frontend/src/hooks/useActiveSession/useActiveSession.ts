import { useEffect, useEffectEvent } from 'react'

import { countElapsed } from '@utils/countElapsed/countElapsed'

import {
  cancelFocusSession,
  finishFocusSession,
  pauseFocusSession,
  resumeFocusSession,
} from '@api/focusSessions/focusSessions.api'
import { ignoreConflict } from '@api/ignoreConflict/ignoreConflict'

import type { TActiveSession } from '@hooks/api/dashboard/useDashboard/useDashboard.types'

import { useMusic } from '../useMusic/useMusic'
import { useNow } from '../useNow/useNow'
import { useOptimisticSave } from '../useOptimisticSave/useOptimisticSave'

export const useActiveSession = (session: TActiveSession, clockOffset: number) => {
  const music = useMusic()
  const { save, unsaved } = useOptimisticSave()
  const serverNow = useNow() + clockOffset

  const elapsedSeconds = countElapsed(session, serverNow)
  const remainingSeconds = session.plannedSeconds - elapsedSeconds
  const isFocusOver = session.kind !== 'MEDITATION' && remainingSeconds === 0

  const send = (request: () => Promise<unknown>) => save({ request: () => request().catch(ignoreConflict) })

  const pause = () => {
    music?.pause()
    return send(() => pauseFocusSession({ id: session.id }))
  }

  const resume = () => {
    music?.play()
    return send(() => resumeFocusSession({ id: session.id }))
  }

  const finish = (actualSeconds?: number) => {
    music?.pause()
    return send(() => finishFocusSession({ actualSeconds, id: session.id }))
  }

  const discardSession = () => {
    music?.pause()
    return send(() => cancelFocusSession({ id: session.id }))
  }

  const finishOnTime = useEffectEvent(() => finish(session.plannedSeconds))

  useEffect(() => {
    if (isFocusOver) {
      finishOnTime()
    }
  }, [isFocusOver])

  return {
    discardSession,
    elapsedSeconds,
    endsAt: serverNow + remainingSeconds * 1000,
    endSession: () => finish(),
    pause,
    remainingSeconds,
    resume,
    unsaved,
  }
}
