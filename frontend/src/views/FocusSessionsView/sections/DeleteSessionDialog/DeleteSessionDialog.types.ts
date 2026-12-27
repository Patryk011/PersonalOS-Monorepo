import type { ISessionRow } from '../SessionWeek/SessionWeek.types'

export interface IDeleteSessionDialogProps {
  onClose: () => void
  onDelete: (session: Pick<ISessionRow['session'], 'id'>) => Promise<unknown>
  row?: ISessionRow
}
