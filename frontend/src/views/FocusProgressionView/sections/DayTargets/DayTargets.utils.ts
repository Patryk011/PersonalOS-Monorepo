import type { ITargetDay } from '@hooks/api/focusProgression/useFocusProgression/useFocusProgression.types'

export const toDayNote = (seconds: number, days: ReadonlyArray<Pick<ITargetDay, 'seconds'>>, workSeconds: number) => {
  if (seconds === 0) {
    return 'No sessions'
  }
  const average = days.reduce((sum, day) => sum + day.seconds, 0) / days.length
  const count = Math.ceil(seconds / workSeconds)
  return `${seconds >= average ? 'High' : 'Low'} intensity, ${count} ${count === 1 ? 'session' : 'sessions'}`
}
