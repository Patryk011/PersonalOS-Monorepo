import { Button } from '@atoms/Button/Button'
import { PlanMark } from '@atoms/PlanMark/PlanMark'
import { Typography } from '@atoms/Typography/Typography'

import { markKinds } from './PaymentRow.consts'
import type { IPaymentRowProps } from './PaymentRow.types'

import styles from './PaymentRow.module.scss'

export const PaymentRow = ({ amount, note, onConfirm, state, title }: IPaymentRowProps) => (
  <li className={styles.paymentRow}>
    <div>
      <Typography as="p" hasTabularNumbers variant="labelMd">
        {`${title}, ${amount}`}
      </Typography>
      <PlanMark kind={markKinds[state]} tone="finance">
        {note}
      </PlanMark>
    </div>
    {onConfirm && (
      <Button aria-label={`Confirm ${title}`} onClick={onConfirm} variant="secondary">
        Confirm
      </Button>
    )}
  </li>
)
