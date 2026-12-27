import { formatMoney } from '@utils/formatMoney/formatMoney'
import { formatShortDay } from '@utils/formatShortDay/formatShortDay'

import { toPaymentState } from '@hooks/api/plannedPayments/usePaymentActions/usePaymentActions.utils'

import { TextLink } from '@atoms/TextLink/TextLink'
import { Typography } from '@atoms/Typography/Typography'

import { Section } from '@molecules/Section/Section'

import { PaymentRow } from '../PaymentRow/PaymentRow'
import { awaitingBillsText } from './AwaitingBills.consts'
import type { IAwaitingBillsProps } from './AwaitingBills.types'

export const AwaitingBills = ({ bills, onConfirm }: IAwaitingBillsProps) => {
  const awaiting = bills.filter((bill) => toPaymentState(bill) === 'planned')
  const total = awaiting.reduce((sum, { plannedAmount }) => sum + plannedAmount.amountMinor, 0)
  const currency = awaiting[0]?.plannedAmount.currency

  return (
    <Section
      aside={
        currency && (
          <Typography hasTabularNumbers variant="labelMd">
            {formatMoney(total, currency)}
          </Typography>
        )
      }
      id="awaiting"
      title={awaitingBillsText.title}
    >
      {awaiting.length === 0 && (
        <Typography as="p" tone="secondary" variant="bodyMd">
          {bills.length > 0 ? awaitingBillsText.confirmed : awaitingBillsText.empty}
        </Typography>
      )}
      {bills.length === 0 && <TextLink href="/finance/recurring">{awaitingBillsText.add}</TextLink>}
      <ul>
        {awaiting.map((bill) => (
          <PaymentRow
            amount={formatMoney(bill.plannedAmount.amountMinor, bill.plannedAmount.currency)}
            key={bill.id}
            note={`Planned for ${formatShortDay(new Date(`${bill.dueDate}T00:00`))}`}
            onConfirm={() => onConfirm(bill)}
            state="planned"
            title={bill.title}
          />
        ))}
      </ul>
    </Section>
  )
}
