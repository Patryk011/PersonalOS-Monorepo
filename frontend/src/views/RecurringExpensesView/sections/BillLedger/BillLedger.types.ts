import type { IBill } from '@hooks/useRecurringExpenses/useRecurringExpenses.types'

export interface IBillLedgerProps {
  bills: ReadonlyArray<IBill>
  onChoose: (bill: IBill, dialog: 'confirm' | 'edit') => void
  today: Date
}
