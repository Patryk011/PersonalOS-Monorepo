import { formatMoney } from '@utils/formatMoney/formatMoney'

import { Typography } from '@atoms/Typography/Typography'

import type { IMonthBalanceProps } from './MonthBalance.types'
import { toBalanceText } from './MonthBalance.utils'

import styles from './MonthBalance.module.scss'

export const MonthBalance = ({ summary, today }: IMonthBalanceProps) => (
  <section aria-labelledby="balance-title" className={styles.monthBalance}>
    <Typography as="h2" id="balance-title" tone="secondary" variant="bodyMd">
      {`Balance so far in ${today.toLocaleDateString('en-GB', { month: 'long' })}`}
    </Typography>
    <Typography as="p" className={styles.amount} hasTabularNumbers variant="timerMd">
      {formatMoney(summary.balance.amountMinor, summary.balance.currency)}
    </Typography>
    <Typography as="p" hasTabularNumbers tone="secondary" variant="bodyMd">
      {toBalanceText(summary)}
    </Typography>
  </section>
)
