import { use, useEffect } from 'react'

import { AlarmContext } from '@providers/AlarmProvider/AlarmProvider'

import type { IAlarmSession } from './useAlarm.types'
import { toAlarm } from './useAlarm.utils'

export const useAlarm = (session: IAlarmSession | null = null, clockOffset?: number) => {
  const setAlarm = use(AlarmContext)?.setAlarm

  useEffect(() => {
    if (clockOffset !== undefined) {
      setAlarm?.(toAlarm(session, clockOffset))
    }
  }, [clockOffset, session, setAlarm])
}
