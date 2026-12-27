import type { ISessionRow } from '../SessionWeek/SessionWeek.types'

export interface IDeleteSessionDialogProps {
  onClose: () => void
  onDelete: (sessionId: string) => Promise<void>
  row?: ISessionRow
}
