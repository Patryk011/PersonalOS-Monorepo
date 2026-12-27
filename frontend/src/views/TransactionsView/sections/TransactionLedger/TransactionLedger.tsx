import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { transactionLedgerText } from './TransactionLedger.consts'
import type { ITransactionLedgerProps } from './TransactionLedger.types'
import { groupByDay, toAmountLabel, toDayText, toDayTitle } from './TransactionLedger.utils'

import styles from './TransactionLedger.module.scss'

export const TransactionLedger = ({ entries, onEdit, today }: ITransactionLedgerProps) => (
  <div className={styles.ledger}>
    <Typography aria-hidden="true" as="div" className={styles.head} tone="secondary" variant="labelSm">
      <span>{transactionLedgerText.date}</span>
      <span>{transactionLedgerText.name}</span>
      <span>{transactionLedgerText.category}</span>
      <span className={styles.end}>{transactionLedgerText.amount}</span>
    </Typography>
    <div className={styles.days}>
      {groupByDay(entries).map((day) => (
        <section aria-labelledby={`day-${day.date}`} className={styles.day} key={day.date}>
          <Typography as="h2" className={styles.title} id={`day-${day.date}`} variant="headingSm">
            {toDayTitle(day.date, today)}
          </Typography>
          <ul>
            {day.entries.map((entry) => {
              const { category, id, title, transaction } = entry

              return (
                <li className={styles.row} key={id}>
                  <Typography
                    aria-hidden="true"
                    className={styles.date}
                    hasTabularNumbers
                    tone="secondary"
                    variant="bodyMd"
                  >
                    {toDayText(day.date)}
                  </Typography>
                  <Typography as="p" variant="bodyMd">
                    {title}
                  </Typography>
                  <Typography as="p" className={styles.category} variant="bodyMd">
                    {category}
                  </Typography>
                  <Typography as="p" className={styles.amount} hasTabularNumbers variant="labelMd">
                    {toAmountLabel(entry)}
                  </Typography>
                  {transaction && (
                    <Button
                      className={styles.edit}
                      icon="pencil"
                      isIconOnly
                      onClick={() => onEdit(transaction)}
                      variant="ghost"
                    >
                      {`Edit ${title}`}
                    </Button>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  </div>
)
