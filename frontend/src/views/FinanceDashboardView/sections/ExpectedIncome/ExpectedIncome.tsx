import { TextLink } from '@ui/TextLink/TextLink'
import { Typography } from '@ui/Typography/Typography'

import { Section } from '@components/Section/Section'

import { PaymentRow } from '../PaymentRow/PaymentRow'
import { expectedIncomeText } from './ExpectedIncome.consts'
import type { IExpectedIncomeProps } from './ExpectedIncome.types'
import { toIncomeItem } from './ExpectedIncome.utils'

export const ExpectedIncome = ({ onConfirm, payments, received }: IExpectedIncomeProps) => (
  <Section id="expected-income" title={expectedIncomeText.title}>
    {payments.length === 0 && (
      <>
        <Typography as="p" tone="secondary" variant="bodyMd">
          {expectedIncomeText.empty}
        </Typography>
        <TextLink href="/finance/income">{expectedIncomeText.add}</TextLink>
      </>
    )}
    <ul>
      {payments.map((payment) => {
        const item = toIncomeItem(payment, received)

        return (
          <PaymentRow
            {...item}
            key={payment.id}
            onConfirm={item.state === 'planned' ? () => onConfirm(payment) : undefined}
          />
        )
      })}
    </ul>
  </Section>
)
