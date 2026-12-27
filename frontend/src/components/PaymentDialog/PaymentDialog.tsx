import { useState } from 'react'

import { Button } from '@ui/Button/Button'
import { Typography } from '@ui/Typography/Typography'

import { Dialog } from '../Dialog/Dialog'
import { Form } from '../Form/Form'
import { paymentDialogMessages } from './PaymentDialog.messages'
import type { IPaymentDialogProps } from './PaymentDialog.types'
import { toMonthOf, toNextText } from './PaymentDialog.utils'
import { PaymentForm } from './PaymentForm/PaymentForm'

export const PaymentDialog = ({
  isOpen,
  messages,
  onClose,
  onConfirm,
  onSkip,
  payment,
  today,
}: IPaymentDialogProps) => {
  const [isSkipping, setIsSkipping] = useState(false)

  const text = { ...paymentDialogMessages[payment.sourceType], ...messages }

  const close = () => {
    setIsSkipping(false)
    onClose()
  }

  const handleSkip = async () => {
    await onSkip(payment.id)
    close()
  }

  return (
    <>
      <Dialog
        id="confirm-payment"
        isOpen={isOpen && !isSkipping}
        onClose={() => !isSkipping && close()}
        title={`Confirm ${payment.title}`}
      >
        <PaymentForm
          onConfirm={async (values) => {
            await onConfirm(payment.id, values)
            close()
          }}
          onSkip={() => setIsSkipping(true)}
          payment={payment}
          text={text}
          today={today}
        />
      </Dialog>
      <Dialog
        id="skip-payment"
        isOpen={isOpen && isSkipping}
        onClose={() => isSkipping && close()}
        title={`Skip ${payment.title} in ${toMonthOf(payment)}?`}
      >
        <Form
          actionsLayout="dialog"
          onSubmit={handleSkip}
          secondaryAction={
            <Button onClick={() => setIsSkipping(false)} variant="secondary">
              {text.back}
            </Button>
          }
          submitLabel={`Skip ${toMonthOf(payment)}`}
        >
          {() => (
            <Typography as="p" hasTabularNumbers tone="secondary" variant="bodyMd">
              {`${text.skipDescription} ${toNextText(payment)}`}
            </Typography>
          )}
        </Form>
      </Dialog>
    </>
  )
}
