import type { TActiveSession } from '@hooks/api/dashboard/useDashboard/useDashboard.types'

import type { TAppModule } from '@providers/SessionProvider/SessionProvider.types'

import { quickActions } from './QuickAdd.consts'

const toRunningNote = (id: string, session: null | TActiveSession) => {
  if (id === 'focus' && session?.kind === 'FOCUS_WORK') {
    return session.sessionNumber ? `Session ${session.sessionNumber} is running` : 'Session is running'
  }
  if (id === 'focus' && session?.kind === 'FOCUS_BREAK') {
    return 'Break is running'
  }
  return id === 'meditation' && session?.kind === 'MEDITATION' ? 'Session is running' : undefined
}

export const toQuickActions = (session: null | TActiveSession, isEnabled: (module?: TAppModule) => boolean) =>
  quickActions
    .filter(({ module }) => isEnabled(module))
    .map((action) => ({ ...action, note: toRunningNote(action.id, session) }))
