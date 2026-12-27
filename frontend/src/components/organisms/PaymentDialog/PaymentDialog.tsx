import { useState } from 'react'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { Dialog } from '@molecules/Dialog/Dialog'

import { Form } from '@organisms/Form/Form'

import { paymentDialogMessages } from './PaymentDialog.messages'
import type { IPaymentDialogProps } from './PaymentDialog.types'
import { toMonthOf, toNextText } from './PaymentDialog.utils'
import { PaymentForm } from './PaymentForm/PaymentForm'

export const PaymentDialog = ({
  isOpen,
  messages,
  onClose,
  onConfirm,
  onReopen,
  onSkip,
  payment,
  today,
}: IPaymentDialogProps) => {
  const [isReplanning, setIsReplanning] = useState(false)

  const text = { ...paymentDialogMessages[payment.sourceType], ...messages }
  const month = toMonthOf(payment)
  const replan =
    onReopen && payment.status === 'SKIPPED'
      ? {
          description: text.reopenDescription,
          label: text.reopen,
          save: onReopen,
          submitLabel: text.reopen,
          title: `Plan ${payment.title} in ${month} again?`,
        }
      : {
          description: `${text.skipDescription} ${toNextText(payment)}`,
          label: text.skip,
          save: onSkip,
          submitLabel: `Skip ${month}`,
          title: `Skip ${payment.title} in ${month}?`,
        }

  const close = () => {
    setIsReplanning(false)
    onClose()
  }

  const handleReplan = async () => {
    await replan.save({ id: payment.id })
    close()
  }

  return (
    <>
      <Dialog
        id="confirm-payment"
        isOpen={isOpen && !isReplanning}
        onClose={() => !isReplanning && close()}
        title={`Confirm ${payment.title}`}
      >
        <PaymentForm
          onConfirm={async (values) => {
            await onConfirm({ ...values, id: payment.id })
            close()
          }}
          payment={payment}
          secondaryAction={
            <Button onClick={() => setIsReplanning(true)} variant="ghost">
              {replan.label}
            </Button>
          }
          text={text}
          today={today}
        />
      </Dialog>
      <Dialog
        id="replan-payment"
        isOpen={isOpen && isReplanning}
        onClose={() => isReplanning && close()}
        title={replan.title}
      >
        <Form
          actionsLayout="dialog"
          onSubmit={handleReplan}
          secondaryAction={
            <Button onClick={() => setIsReplanning(false)} variant="secondary">
              {text.back}
            </Button>
          }
          submitLabel={replan.submitLabel}
        >
          {() => (
            <Typography as="p" hasTabularNumbers tone="secondary" variant="bodyMd">
              {replan.description}
            </Typography>
          )}
        </Form>
      </Dialog>
    </>
  )
}
