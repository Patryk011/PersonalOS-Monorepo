import type {
  IFocusSessions,
  TFocusSession,
  TFocusSessionChange,
  TNewFocusSession,
} from '@hooks/api/focusSessions/useFocusSessions/useFocusSessions.types'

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
  onAdd: (session: TNewFocusSession) => Promise<unknown>
  onChange: (change: Pick<TFocusSession, 'id'> & TFocusSessionChange) => Promise<unknown>
  onClose: () => void
  onDelete: (row: ISessionRow) => void
  row?: ISessionRow
}
