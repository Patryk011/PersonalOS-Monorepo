import type { TIncomeRow } from '@hooks/api/incomeSources/useIncome/useIncome.types'

export interface ISourceLedgerProps {
  onChoose: (row: TIncomeRow, dialog: 'confirm' | 'editSource') => void
  rows: ReadonlyArray<TIncomeRow>
}
