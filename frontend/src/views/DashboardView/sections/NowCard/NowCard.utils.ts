import { formatDuration } from '@utils/formatDuration/formatDuration'
import { toHour } from '@utils/toHour/toHour'

import type { TActiveSession, TDashboard } from '@hooks/api/dashboard/useDashboard/useDashboard.types'

import type { TIconName, TModuleTone } from '@atoms/Icon/Icon.types'

const toCount = ({ plannedSessionsToday, sessionNumber }: TActiveSession) => {
  if (!sessionNumber) {
    return ''
  }
  return plannedSessionsToday && plannedSessionsToday >= sessionNumber
    ? ` ${sessionNumber} of ${plannedSessionsToday}`
    : ` ${sessionNumber}`
}

const kinds: Record<TActiveSession['kind'], { icon: TIconName; name: string; tone?: TModuleTone }> = {
  FOCUS_BREAK: { icon: 'timer', name: 'break' },
  FOCUS_WORK: { icon: 'timer', name: 'focus session', tone: 'focus' },
  MEDITATION: { icon: 'flower-2', name: 'meditation', tone: 'meditation' },
}

const titles: Record<TActiveSession['kind'], string> = {
  FOCUS_BREAK: 'Break',
  FOCUS_WORK: 'Focus',
  MEDITATION: 'Meditation',
}

export const toNow = (session: TActiveSession) => {
  const { icon, name, tone } = kinds[session.kind]
  const count = session.kind === 'FOCUS_WORK' ? toCount(session) : ''
  return {
    icon,
    status: `Now, ${name}${count}${session.pausedAt ? ', paused' : ''}`,
    title: session.taskTitle ?? titles[session.kind],
    tone,
  }
}

export const toTimeNote = (pausedAt: null | string, endsAt: number, timeZone: string) =>
  pausedAt ? `Paused at ${toHour(Date.parse(pausedAt), timeZone)}` : `left, ends at ${toHour(endsAt, timeZone)}`

export const toPlanText = ({ durationSeconds }: TDashboard['upcoming'][number]) =>
  `Planned ${formatDuration(durationSeconds)}`
