import { toIsoDay } from '@utils/toIsoDay/toIsoDay'
import { toMonthKey } from '@utils/toMonthKey/toMonthKey'

import { announceChange } from '@hooks/useLoad/useLoad.utils'
import { useTransactions } from '@hooks/useTransactions/useTransactions'

import { Typography } from '@atoms/Typography/Typography'

import { ExpenseForm } from '@components/ExpenseForm/ExpenseForm'
import { LoadFailure } from '@components/LoadFailure/LoadFailure'

import { quickExpenseMessages } from './QuickExpense.messages'
import type { IQuickExpenseProps } from './QuickExpense.types'

export const QuickExpense = ({ currency, messages, onCancel, onSaved, today }: IQuickExpenseProps) => {
  const { addExpense, categories, hasFailed, retry } = useTransactions(toMonthKey(today))

  const { loading } = { ...quickExpenseMessages, ...messages }

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!categories) {
    return (
      <Typography aria-busy="true" as="p" tone="secondary" variant="bodyMd">
        {loading}
      </Typography>
    )
  }

  return (
    <ExpenseForm
      categories={categories}
      currency={currency}
      onCancel={onCancel}
      onSave={async (expense) => {
        onSaved(await addExpense(expense))
        announceChange()
      }}
      today={toIsoDay(today)}
    />
  )
}
