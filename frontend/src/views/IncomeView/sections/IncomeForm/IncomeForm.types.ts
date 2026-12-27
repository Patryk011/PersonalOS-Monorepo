import type { IIncomeSourceValues } from '@hooks/useIncome/useIncome.types'
import type { TTransactionValues } from '@hooks/useTransactions/useTransactions.types'

export interface IIncomeFormProps {
  currency: string
  onCancel: () => void
  onSaveIrregular: (values: TTransactionValues) => Promise<void>
  onSaveSource: (values: IIncomeSourceValues) => Promise<void>
  today: string
}
