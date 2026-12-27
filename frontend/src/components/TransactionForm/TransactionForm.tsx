import { toAmountText } from '@utils/toAmountText/toAmountText'

import { SelectField } from '@molecules/SelectField/SelectField'
import { TextField } from '@molecules/TextField/TextField'

import { Form } from '@components/Form/Form'

import { longestTitle } from './TransactionForm.consts'
import { transactionFormMessages } from './TransactionForm.messages'
import type { ITransactionFormProps } from './TransactionForm.types'
import { readTransaction, toTransactionChange, validateTransaction } from './TransactionForm.utils'

import styles from './TransactionForm.module.scss'

export const TransactionForm = ({
  categories = [],
  currency,
  messages,
  onSave,
  secondaryAction,
  submitLabel,
  today,
  transaction,
  type,
}: ITransactionFormProps) => {
  const text = { ...transactionFormMessages, ...messages }
  const usedCurrency = transaction?.amount.currency ?? currency
  const isIncome = type === 'INCOME'

  const handleSubmit = async (data: FormData) => {
    const values = readTransaction(data, usedCurrency)
    const errors = validateTransaction(values, today, text)
    if (errors) {
      return errors
    }
    await onSave(toTransactionChange(values, isIncome))
  }

  return (
    <Form
      actionsLayout="dialog"
      onSubmit={handleSubmit}
      secondaryAction={secondaryAction}
      submitLabel={submitLabel ?? text.save}
    >
      {(errors) => (
        <>
          <TextField
            autoComplete="off"
            defaultValue={transaction?.title}
            error={errors.title}
            id="transaction-title"
            label={text.name}
            maxLength={longestTitle}
            name="title"
          />
          <div className={styles.pair}>
            <TextField
              autoComplete="off"
              defaultValue={transaction && toAmountText(transaction.amount.amountMinor, usedCurrency)}
              error={errors.amount ?? errors.amountMinor}
              id="transaction-amount"
              inputMode="decimal"
              label={`${text.amount}, ${usedCurrency}`}
              name="amount"
            />
            <TextField
              defaultValue={transaction?.date ?? today}
              error={errors.date}
              id="transaction-date"
              label={text.date}
              max={today}
              name="date"
              type="date"
            />
          </div>
          {!isIncome && (
            <SelectField
              defaultValue={transaction?.categoryId ?? ''}
              id="transaction-category"
              label={text.category}
              name="category"
              options={[
                { label: text.noCategory, value: '' },
                ...categories.map(({ id, name }) => ({ label: name, value: id })),
              ]}
            />
          )}
        </>
      )}
    </Form>
  )
}
