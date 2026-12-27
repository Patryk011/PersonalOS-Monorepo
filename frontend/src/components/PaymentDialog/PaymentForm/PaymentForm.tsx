import { useState } from 'react'

import { readMoney } from '@utils/readMoney/readMoney'
import { toAmountText } from '@utils/toAmountText/toAmountText'

import { Button } from '@ui/Button/Button'
import { TextField } from '@ui/TextField/TextField'
import { Typography } from '@ui/Typography/Typography'

import { Form } from '../../Form/Form'
import { toDifference, toPlanText, validatePayment } from '../PaymentDialog.utils'
import type { IPaymentFormProps } from './PaymentForm.types'

import styles from './PaymentForm.module.scss'

export const PaymentForm = ({ onConfirm, onSkip, payment, text, today }: IPaymentFormProps) => {
  const { amountMinor, currency } = payment.plannedAmount
  const [clientId] = useState(() => crypto.randomUUID())
  const [amount, setAmount] = useState(toAmountText(amountMinor, currency))

  const handleSubmit = async (data: FormData) => {
    const actualAmountMinor = readMoney(amount, currency)
    const paidDate = String(data.get('paidDate'))
    const errors = validatePayment({ amountMinor: actualAmountMinor, paidDate }, today, text)
    if (errors) {
      return errors
    }
    await onConfirm({ actualAmountMinor, clientId, paidDate })
  }

  return (
    <Form
      actionsLayout="dialog"
      onSubmit={handleSubmit}
      secondaryAction={
        <Button onClick={onSkip} variant="ghost">
          {text.skip}
        </Button>
      }
      submitLabel={text.confirm}
    >
      {(errors) => (
        <>
          <Typography as="p" hasTabularNumbers tone="secondary" variant="bodyMd">
            {toPlanText(payment)}
          </Typography>
          <div className={styles.pair}>
            <TextField
              autoComplete="off"
              error={errors.amount ?? errors.actualAmountMinor}
              hint={toDifference(amount, payment)}
              id="payment-amount"
              inputMode="decimal"
              label={`${text.amount}, ${currency}`}
              name="amount"
              onChange={(event) => setAmount(event.target.value)}
              value={amount}
            />
            <TextField
              defaultValue={today}
              error={errors.paidDate}
              id="payment-date"
              label={text.paidOn}
              max={today}
              name="paidDate"
              type="date"
            />
          </div>
        </>
      )}
    </Form>
  )
}
