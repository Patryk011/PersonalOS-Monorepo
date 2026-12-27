import { useState } from 'react'

import { readMoney } from '@utils/readMoney/readMoney'
import { toAmountText } from '@utils/toAmountText/toAmountText'

import { Typography } from '@atoms/Typography/Typography'

import { TextField } from '@molecules/TextField/TextField'

import { Form } from '@components/Form/Form'

import { contributionFormText } from './ContributionForm.consts'
import type { IContributionFormProps } from './ContributionForm.types'
import { toResultText, toSavedText } from './ContributionForm.utils'

import styles from './ContributionForm.module.scss'

export const ContributionForm = ({ contribution, goal, onSave, secondaryAction, today }: IContributionFormProps) => {
  const { currency } = goal.savedAmount
  const startMinor = contribution?.amount.amountMinor ?? goal.monthlyPlan.amountMinor

  const [clientId] = useState(() => crypto.randomUUID())
  const [amount, setAmount] = useState(startMinor > 0 ? toAmountText(startMinor, currency) : '')
  const [date, setDate] = useState(today)

  const amountMinor = readMoney(amount, currency)
  const isPlanned = date > today

  const handleSubmit = async () => {
    if (!(amountMinor > 0)) {
      return { amount: contributionFormText.amountError }
    }
    if (!date) {
      return { date: contributionFormText.dateError }
    }
    await onSave({ amountMinor, clientId, confirmed: !isPlanned, date })
  }

  return (
    <Form
      actionsLayout="dialog"
      onSubmit={handleSubmit}
      secondaryAction={secondaryAction}
      submitLabel={isPlanned ? contributionFormText.plan : contributionFormText.confirm}
    >
      {(errors) => (
        <>
          <Typography as="p" hasTabularNumbers tone="secondary" variant="bodyMd">
            {toSavedText(goal)}
          </Typography>
          <div className={styles.pair}>
            <TextField
              autoComplete="off"
              error={errors.amount ?? errors.amountMinor}
              id="contribution-amount"
              inputMode="decimal"
              label={`${contributionFormText.amount}, ${currency}`}
              name="amount"
              onChange={(event) => setAmount(event.target.value)}
              value={amount}
            />
            <TextField
              error={errors.date}
              id="contribution-date"
              label={contributionFormText.date}
              name="date"
              onChange={(event) => setDate(event.target.value)}
              type="date"
              value={date}
            />
          </div>
          <Typography as="p" hasTabularNumbers tone="secondary" variant="bodyMd">
            {toResultText(goal, amountMinor, isPlanned)}
          </Typography>
        </>
      )}
    </Form>
  )
}
