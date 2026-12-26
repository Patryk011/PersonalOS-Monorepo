import type {
  IFocusSessions,
  TFocusSessionChange,
  TNewFocusSession,
} from '@hooks/useFocusSessions/useFocusSessions.types'

import type { ISessionRow } from '../SessionWeek/SessionWeek.types'

export interface ISessionDraft {
  date: string
  linkId: string
  minutes: number
  note: string
  startTime: string
}

export interface ISessionLink {
  id: string
  planItemId?: string
  taskId?: string
  title: string
}

export interface IFirstDraftInput {
  from: Date
  row?: ISessionRow
  timeZone?: string
  today: Date | null
  workSeconds: number
}

export interface ISessionFormProps extends Pick<IFocusSessions, 'planItems' | 'tasks'> {
  from: Date
  onAdd: (session: TNewFocusSession) => Promise<void>
  onChange: (sessionId: string, change: TFocusSessionChange) => Promise<void>
  onClose: () => void
  onDelete: (row: ISessionRow) => void
  row?: ISessionRow
}
