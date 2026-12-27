import type { IMeditationDay } from '@hooks/useMeditation/useMeditation.types'

export const isFirstMeditation = (days: ReadonlyArray<IMeditationDay>, allTimeSessions: number) =>
  allTimeSessions === 0 && days.every(({ entries }) => entries.length === 0)

export const toFirstTitle = (seconds: number) => {
  const minutes = Math.round(seconds / 60)
  return `Sit for ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`
}

export const toTotalText = (duration: string, count: number) =>
  `${duration} in total, over ${count} ${count === 1 ? 'session' : 'sessions'}.`
