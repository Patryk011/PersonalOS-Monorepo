import type { IFocusTimer } from '@hooks/useFocusTimer/useFocusTimer.types'

import { sessionTimerText, tickCount } from './SessionTimer.consts'

export const toCountdown = (seconds: number) =>
  [Math.floor(seconds / 60), seconds % 60].map((part) => String(part).padStart(2, '0')).join(':')

const toHour = (moment: number, timeZone?: string) =>
  new Date(moment).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone })

export const toStatusText = ({
  isEndedEarly,
  plannedCount,
  sessionNumber,
  stage,
}: Pick<IFocusTimer, 'isEndedEarly' | 'plannedCount' | 'sessionNumber' | 'stage'>) => {
  const count = plannedCount >= sessionNumber ? `${sessionNumber} of ${plannedCount}` : `${sessionNumber}`
  if (stage === 'break') {
    return `Break, sessions done: ${count}`
  }
  if (stage === 'complete') {
    return `Session ${count} ${isEndedEarly ? 'ended early' : 'complete'}`
  }
  return stage === 'paused' ? `Session ${count}, paused` : `Session ${count}`
}

export const toNote = (
  { endsAt, pausedAt, stage }: Pick<IFocusTimer, 'endsAt' | 'pausedAt' | 'stage'>,
  timeZone?: string,
) => {
  if (stage === 'complete') {
    return sessionTimerText.saved
  }
  if (stage === 'ready') {
    return `Ends at ${toHour(endsAt, timeZone)} if you start now`
  }
  return pausedAt
    ? `Paused at ${toHour(Date.parse(pausedAt), timeZone)}. Paused time is not counted.`
    : `left, ends at ${toHour(endsAt, timeZone)}`
}

export const toTicks = (plannedSeconds: number) =>
  Array.from({ length: tickCount + 1 }, (_, index) => Math.round((plannedSeconds / 60 / tickCount) * index))
