import { formatMoney } from '@utils/formatMoney/formatMoney'
import { formatShortDay } from '@utils/formatShortDay/formatShortDay'

import { Button } from '@atoms/Button/Button'
import { PlanMark } from '@atoms/PlanMark/PlanMark'
import { Typography } from '@atoms/Typography/Typography'

import { billLedgerText, billMarks } from './BillLedger.consts'
import type { IBillLedgerProps } from './BillLedger.types'

import styles from './BillLedger.module.scss'

export const BillLedger = ({ bills, onChoose, today }: IBillLedgerProps) => (
  <div className={styles.ledger}>
    <Typography aria-hidden="true" as="div" className={styles.head} tone="secondary" variant="labelSm">
      <span>{billLedgerText.bill}</span>
      <span className={styles.end}>{billLedgerText.amount}</span>
      <span>{billLedgerText.due}</span>
      <span>{today.toLocaleDateString('en-GB', { month: 'long' })}</span>
    </Typography>
    <ul>
      {bills.map((bill) => {
        const { payment, source, state } = bill
        const { amountMinor, currency } = payment.confirmedAmount ?? payment.plannedAmount
        const { kind, label } = billMarks[state]

        return (
          <li className={styles.row} key={payment.id}>
            <Typography as="p" variant="labelMd">
              {payment.title}
            </Typography>
            <div className={styles.facts}>
              <Typography className={styles.end} hasTabularNumbers variant="bodyMd">
                <span className={styles.label}>{billLedgerText.amount} </span>
                {formatMoney(amountMinor, currency)}
              </Typography>
              <Typography hasTabularNumbers variant="bodyMd">
                <span className={styles.label}>{billLedgerText.due} </span>
                {formatShortDay(new Date(`${payment.dueDate}T00:00`))}
              </Typography>
              <PlanMark kind={kind} tone="finance">
                {label}
              </PlanMark>
            </div>
            <div className={styles.actions}>
              {state !== 'confirmed' && (
                <Button
                  aria-label={`Confirm ${payment.title}`}
                  onClick={() => onChoose(bill, 'confirm')}
                  variant="secondary"
                >
                  {billLedgerText.confirm}
                </Button>
              )}
              {source && (
                <Button icon="ellipsis" isIconOnly onClick={() => onChoose(bill, 'edit')} variant="ghost">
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
