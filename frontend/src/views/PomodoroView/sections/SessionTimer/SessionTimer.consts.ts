import type { TTimerStage } from '@hooks/useFocusTimer/useFocusTimer.types'

import type { ITimerButton } from './SessionTimer.types'

const endSession: ITimerButton = { action: 'endSession', icon: 'square', label: 'End session', variant: 'secondary' }

const skipBreak: ITimerButton = { action: 'skipBreak', icon: 'skip-forward', label: 'Skip break', variant: 'secondary' }

export const buttonsByStage: Record<TTimerStage, ReadonlyArray<ITimerButton>> = {
  break: [skipBreak],
  complete: [{ action: 'startBreak', icon: 'play', label: 'Start break', variant: 'primary' }, skipBreak],
  paused: [{ action: 'resume', icon: 'play', label: 'Resume', variant: 'primary' }, endSession],
  ready: [{ action: 'startFocus', icon: 'play', label: 'Start focus', variant: 'primary' }],
  running: [{ action: 'pause', icon: 'pause', label: 'Pause', variant: 'primary' }, endSession],
}

export const sessionTimerText = {
  saved: 'Your focus time is saved.',
  title: 'Focus timer',
}

export const tickCount = 5
