import type { TMoney } from '@hooks/useTransactions/useTransactions.types'

import type { moneyBarMessages } from './MoneyBar.messages'

export interface IMoneyBarProps {
  actual: TMoney
  messages?: Partial<typeof moneyBarMessages>
  planned?: TMoney
  size?: 'lg'
}
