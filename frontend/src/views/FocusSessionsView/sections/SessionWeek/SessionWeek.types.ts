import type { IFocusSessions, TFocusDay, TFocusSession } from '@hooks/useFocusSessions/useFocusSessions.types'

export interface ISessionWeekProps {
  from: Date
}

export interface ISessionDaysInput extends IFocusSessions {
  today: Date | null
}

export interface ISessionRow {
  session: TFocusSession
  title?: string
}

export interface ISessionDay extends Pick<TFocusDay, 'actualSeconds' | 'date' | 'plannedSeconds'> {
  rows: ReadonlyArray<ISessionRow>
  title: string
}
