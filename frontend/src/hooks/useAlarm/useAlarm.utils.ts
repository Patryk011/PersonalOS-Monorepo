import type { IAlarm } from '@providers/AlarmProvider/AlarmProvider.types'

import type { IAlarmSession } from './useAlarm.types'

const alarmKinds: Partial<Record<IAlarmSession['kind'], IAlarm['kind']>> = {
  BREAK: 'BREAK',
  FOCUS_BREAK: 'BREAK',
  FOCUS_WORK: 'WORK',
  WORK: 'WORK',
}

export const toAlarm = (session: IAlarmSession | null, clockOffset: number): IAlarm | undefined => {
  const kind = session && alarmKinds[session.kind]
  if (!kind || session.pausedAt) {
    return
  }
  const { pausedSeconds, plannedSeconds, startedAt } = session
  return { endsAt: Date.parse(startedAt) + (pausedSeconds + plannedSeconds) * 1000 - clockOffset, kind }
}
