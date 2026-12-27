import type { IIncomeSourceValues } from '@hooks/api/incomeSources/useIncome/useIncome.types'
import type { TTransactionValues } from '@hooks/api/transactions/useTransactions/useTransactions.types'

export interface IIncomeFormProps {
  currency: string
  onCancel: () => void
  onSaveIrregular: (values: TTransactionValues) => Promise<void>
  onSaveSource: (values: IIncomeSourceValues) => Promise<void>
  today: string
}
