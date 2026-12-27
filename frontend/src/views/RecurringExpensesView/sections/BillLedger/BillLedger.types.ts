import type { TBill } from '@hooks/useRecurringExpenses/useRecurringExpenses.types'

export interface IBillLedgerProps {
  bills: ReadonlyArray<TBill>
  onChoose: (bill: TBill, dialog: 'confirm' | 'edit') => void
  today: Date
}
