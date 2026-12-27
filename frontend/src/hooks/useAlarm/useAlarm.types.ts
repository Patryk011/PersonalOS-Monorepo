import type { ITimedSession } from '@utils/countElapsed/countElapsed.types'

export interface IAlarmSession extends ITimedSession {
  kind: 'BREAK' | 'FOCUS_BREAK' | 'FOCUS_WORK' | 'MEDITATION' | 'WORK'
}
