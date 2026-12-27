import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { sourceLedgerText } from './SourceLedger.consts'
import type { ISourceLedgerProps } from './SourceLedger.types'
import { toFact } from './SourceLedger.utils'

import styles from './SourceLedger.module.scss'

export const SourceLedger = ({ onChoose, rows }: ISourceLedgerProps) => (
  <div>
    <Typography aria-hidden="true" as="div" className={styles.head} tone="secondary" variant="labelSm">
      <span>{sourceLedgerText.source}</span>
      <span className={styles.end}>{sourceLedgerText.planned}</span>
      <span className={styles.end}>{sourceLedgerText.received}</span>
    </Typography>
    <ul>
      {rows.map((row) => {
        const { payment, source, state } = row
        const { confirmedAmount, confirmedDate } = payment
        const planned = toFact(payment.plannedAmount, payment.dueDate)
        const received = confirmedAmount && confirmedDate && toFact(confirmedAmount, confirmedDate)

        return (
          <li className={styles.row} key={payment.id}>
            <div>
              <Typography as="p" variant="labelMd">
                {payment.title}
              </Typography>
              {source?.note && (
                <Typography as="p" tone="secondary" variant="bodySm">
                  {source.note}
                </Typography>
              )}
            </div>
            <div className={styles.facts}>
              <div className={styles.end}>
                <Typography as="p" hasTabularNumbers variant="bodyMd">
                  <span className={styles.label}>{sourceLedgerText.planned} </span>
                  {planned.amount}
                </Typography>
                <Typography as="p" hasTabularNumbers tone="secondary" variant="bodySm">
                  {planned.day}
                </Typography>
              </div>
              <div className={styles.end}>
                <Typography as="p" hasTabularNumbers tone={received ? undefined : 'secondary'} variant="bodyMd">
                  <span className={styles.label}>{sourceLedgerText.received} </span>
                  {received
                    ? received.amount
                    : state === 'skipped'
                      ? sourceLedgerText.skipped
                      : sourceLedgerText.notYet}
                </Typography>
                {received && (
                  <Typography as="p" hasTabularNumbers tone="secondary" variant="bodySm">
                    {received.day}
                  </Typography>
                )}
              </div>
            </div>
            <div className={styles.actions}>
              {state !== 'confirmed' && (
                <Button
                  aria-label={`Confirm ${payment.title}`}
                  onClick={() => onChoose(row, 'confirm')}
                  variant="secondary"
                >
                  {sourceLedgerText.confirm}
                </Button>
              )}
              {source && (
                <Button icon="ellipsis" isIconOnly onClick={() => onChoose(row, 'editSource')} variant="ghost">
                  {`Options for ${payment.title}`}
                </Button>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  </div>
)
