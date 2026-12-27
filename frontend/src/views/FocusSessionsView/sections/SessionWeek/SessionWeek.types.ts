import type {
  IFocusSessions,
  TFocusDay,
  TFocusSession,
} from '@hooks/api/focusSessions/useFocusSessions/useFocusSessions.types'

export interface ISessionWeekProps {
  from: Date
}

export interface ISessionDaysInput extends Omit<IFocusSessions, 'tasks'> {
  today: Date | null
}

export interface ISessionRow {
  session: TFocusSession
  title?: string
}

export type TSessionEditor = { kind: 'add'; row?: undefined } | { kind: 'delete' | 'edit'; row: ISessionRow }

export interface ISessionDay extends Pick<TFocusDay, 'actualSeconds' | 'date' | 'plannedSeconds'> {
  rows: ReadonlyArray<ISessionRow>
  title: string
}
