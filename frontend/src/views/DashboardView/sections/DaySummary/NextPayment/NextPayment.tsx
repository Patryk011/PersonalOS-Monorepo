import { useState } from 'react'

import { formatMoney } from '@utils/formatMoney/formatMoney'

import { Button } from '@atoms/Button/Button'
import { PlanMark } from '@atoms/PlanMark/PlanMark'

import { PaymentDialog } from '@components/PaymentDialog/PaymentDialog'
import type { TPlannedPayment } from '@components/PaymentDialog/PaymentDialog.types'

import { SummaryRow } from '../SummaryRow/SummaryRow'
import { nextPaymentText } from './NextPayment.consts'
import type { INextPaymentProps } from './NextPayment.types'
import { toDueText, toPlannedPayment } from './NextPayment.utils'

export const NextPayment = ({ nextPayment, onConfirm, onSkip, today }: INextPaymentProps) => {
  const [chosen, setChosen] = useState<TPlannedPayment>()
  const [isOpen, setIsOpen] = useState(false)

  const openDialog = (payment: TPlannedPayment) => {
    setChosen(payment)
    setIsOpen(true)
  }

  return (
    <>
      {nextPayment ? (
        <SummaryRow
          aside={
            <Button
              aria-label={`${nextPaymentText.confirm} ${nextPayment.title}`}
              onClick={() => openDialog(toPlannedPayment(nextPayment))}
              variant="secondary"
            >
              {nextPaymentText.confirm}
            </Button>
          }
          icon="wallet"
          label={`${nextPayment.title}, ${formatMoney(nextPayment.amount.amountMinor, nextPayment.amount.currency)}`}
          tone="finance"
        >
          <PlanMark kind="planned" tone="finance">
            {toDueText(nextPayment.daysUntilDue)}
          </PlanMark>
        </SummaryRow>
      ) : (
        <SummaryRow
          emptyText={nextPaymentText.nothingPlanned}
          icon="wallet"
          label={nextPaymentText.label}
          tone="finance"
        />
      )}
      {chosen && (
        <PaymentDialog
          isOpen={isOpen}
          key={chosen.id}
          onClose={() => setIsOpen(false)}
          onConfirm={onConfirm}
          onSkip={onSkip}
          payment={chosen}
          today={today}
        />
      )}
    </>
  )
}
