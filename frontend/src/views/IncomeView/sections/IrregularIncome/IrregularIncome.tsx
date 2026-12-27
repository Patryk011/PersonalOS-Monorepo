import { formatMoney } from '@utils/formatMoney/formatMoney'
import { formatShortDay } from '@utils/formatShortDay/formatShortDay'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import type { IIrregularIncomeProps } from './IrregularIncome.types'

import styles from './IrregularIncome.module.scss'

export const IrregularIncome = ({ month, onEdit, transactions }: IIrregularIncomeProps) => {
  if (transactions.length === 0) {
    return (
      <Typography as="p" tone="secondary" variant="bodyMd">
        {`Nothing in ${month}. Use this for money that does not come every month, such as something you sold.`}
      </Typography>
    )
  }

  return (
    <ul>
      {transactions.map((transaction) => (
        <li className={styles.row} key={transaction.id}>
          <Typography hasTabularNumbers tone="secondary" variant="bodyMd">
            {formatShortDay(new Date(`${transaction.date}T00:00`))}
          </Typography>
          <Typography variant="labelMd">{transaction.title}</Typography>
          <Typography hasTabularNumbers variant="bodyMd">
            {formatMoney(transaction.amount.amountMinor, transaction.amount.currency)}
          </Typography>
          <Button icon="pencil" isIconOnly onClick={() => onEdit(transaction)} variant="ghost">
            {`Edit ${transaction.title}`}
          </Button>
        </li>
      ))}
    </ul>
  )
}
