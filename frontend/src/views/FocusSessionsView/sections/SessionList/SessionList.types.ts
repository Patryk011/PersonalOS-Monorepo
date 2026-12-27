import type { ISessionDay, ISessionRow } from '../SessionWeek/SessionWeek.types'

export interface ISessionListProps {
  day: ISessionDay
  onEdit: (row: ISessionRow) => void
}
