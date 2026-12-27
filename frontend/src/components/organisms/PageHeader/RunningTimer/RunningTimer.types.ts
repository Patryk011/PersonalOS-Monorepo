import type { runningTimerMessages } from './RunningTimer.messages'

export interface IRunningTimerProps {
  messages?: Partial<typeof runningTimerMessages>
}
