import type { ITimedSession } from './countElapsed.types'

export const countElapsed = ({ pausedAt, pausedSeconds, plannedSeconds, startedAt }: ITimedSession, now: number) => {
  const countedUntil = pausedAt ? Date.parse(pausedAt) : now
  const passed = Math.floor((countedUntil - Date.parse(startedAt)) / 1000) - pausedSeconds
  return Math.min(Math.max(passed, 0), plannedSeconds)
}
