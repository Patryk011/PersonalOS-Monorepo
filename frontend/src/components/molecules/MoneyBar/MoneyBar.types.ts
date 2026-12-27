import type { TMoney } from '@hooks/api/transactions/useTransactions/useTransactions.types'

import type { moneyBarMessages } from './MoneyBar.messages'

export interface IMoneyBarProps {
  actual: TMoney
  messages?: Partial<typeof moneyBarMessages>
  planned?: TMoney
  size?: 'lg'
}
