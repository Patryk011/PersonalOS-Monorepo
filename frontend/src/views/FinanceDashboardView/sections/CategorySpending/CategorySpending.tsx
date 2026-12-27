import { formatAmount } from '@utils/formatAmount/formatAmount'
import { formatMoney } from '@utils/formatMoney/formatMoney'

import { Typography } from '@atoms/Typography/Typography'

import { Section } from '@components/Section/Section'

import { categorySpendingText } from './CategorySpending.consts'
import type { ICategorySpendingProps } from './CategorySpending.types'
import { toSpending } from './CategorySpending.utils'

import styles from './CategorySpending.module.scss'

export const CategorySpending = ({ summary }: ICategorySpendingProps) => {
  const { amountMinor: recurringMinor, currency } = summary.confirmedRecurringExpenses
  const spending = toSpending(summary)
  const highest = spending[0]?.amountMinor ?? 1

  return (
    <Section id="category-spending" title={`${categorySpendingText.title}, ${currency}`}>
      {spending.length === 0 && (
        <Typography as="p" tone="secondary" variant="bodyMd">
          {categorySpendingText.empty}
        </Typography>
      )}
      <ul className={styles.list}>
        {spending.map(({ amountMinor, id, name }) => (
          <li className={styles.row} key={id}>
            <Typography variant="labelMd">{name}</Typography>
            <div aria-hidden="true" className={styles.bar} style={{ width: `${(amountMinor / highest) * 100}%` }} />
            <Typography className={styles.amount} hasTabularNumbers tone="secondary" variant="bodyMd">
              {formatAmount(amountMinor, currency)}
            </Typography>
          </li>
        ))}
      </ul>
      {recurringMinor > 0 && (
        <Typography as="p" className={styles.note} hasTabularNumbers tone="secondary" variant="bodySm">
          {`Recurring bills are listed separately: ${formatMoney(recurringMinor, currency)} confirmed.`}
        </Typography>
      )}
    </Section>
  )
}
