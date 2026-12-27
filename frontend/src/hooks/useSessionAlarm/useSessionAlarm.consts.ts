import type { IAlarm } from '@providers/AlarmProvider/AlarmProvider.types'

import type { IAlarmMessage } from './useSessionAlarm.types'

export const noticeSeconds = 60

export const timerPath = '/focus/pomodoro'

export const alarmMessages: Record<IAlarm['kind'], IAlarmMessage> = {
  BREAK: { body: 'Start the next session when you are ready.', setting: 'breakEnds', title: 'Break is over' },
  WORK: { body: 'Time for a break.', setting: 'focusSessionEnds', title: 'Focus session is complete' },
}

export const chimeNotes = [
  { frequency: 660, startsAfter: 0 },
  { frequency: 880, startsAfter: 0.25 },
]

export const noteSeconds = 0.6

export const chimeVolume = 0.25
