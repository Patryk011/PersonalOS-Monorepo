import type { IAlarm } from '@providers/AlarmProvider/AlarmProvider.types'

import type { IAlarmMessage, INote } from './useSessionAlarm.types'

export const noticeSeconds = 60

export const latestSoundSeconds = 90

const chime: ReadonlyArray<INote> = [
  { frequency: 660, seconds: 0.6, startsAfter: 0, volume: 0.25 },
  { frequency: 880, seconds: 0.6, startsAfter: 0.25, volume: 0.25 },
]

const gong: ReadonlyArray<INote> = [
  { frequency: 262, seconds: 8, startsAfter: 0, volume: 0.3 },
  { frequency: 263.5, seconds: 8, startsAfter: 0, volume: 0.15 },
  { frequency: 710, seconds: 5, startsAfter: 0, volume: 0.12 },
  { frequency: 1350, seconds: 2.5, startsAfter: 0, volume: 0.05 },
]

const focusPath = '/focus/pomodoro'

export const alarmMessages: Record<IAlarm['kind'], IAlarmMessage> = {
  BREAK: {
    body: 'Start the next session when you are ready.',
    notes: chime,
    path: focusPath,
    title: 'Break is over',
  },
  MEDITATION: {
    body: 'Take a moment before you get up.',
    notes: gong,
    path: '/meditation/session',
    title: 'Meditation is complete',
  },
  WORK: { body: 'Time for a break.', notes: chime, path: focusPath, title: 'Focus session is complete' },
}
