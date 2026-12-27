import { toAmountText } from '@utils/toAmountText/toAmountText'

import { TextField } from '@ui/TextField/TextField'

import { Form } from '../Form/Form'
import { SelectField } from '../SelectField/SelectField'
import { longestTitle } from './TransactionForm.consts'
import { transactionFormMessages } from './TransactionForm.messages'
import type { ITransactionFormProps } from './TransactionForm.types'
import { readTransaction, toTransactionChange, validateTransaction } from './TransactionForm.utils'

import styles from './TransactionForm.module.scss'

export const TransactionForm = ({
  categories,
  messages,
  onSave,
  secondaryAction,
  today,
  transaction,
}: ITransactionFormProps) => {
  const text = { ...transactionFormMessages, ...messages }
  const { amount, categoryId, date, title, type } = transaction
  const isIncome = type === 'INCOME'

  const handleSubmit = async (data: FormData) => {
    const values = readTransaction(data, amount.currency)
    const errors = validateTransaction(values, today, text)
    if (errors) {
      return errors
    }
    await onSave(toTransactionChange(values, isIncome))
  }

  return (
    <Form actionsLayout="dialog" onSubmit={handleSubmit} secondaryAction={secondaryAction} submitLabel={text.save}>
      {(errors) => (
        <>
          <TextField
            autoComplete="off"
            defaultValue={title}
            error={errors.title}
            id="transaction-title"
            label={text.name}
            maxLength={longestTitle}
            name="title"
          />
          <div className={styles.pair}>
            <TextField
              autoComplete="off"
              defaultValue={toAmountText(amount.amountMinor, amount.currency)}
              error={errors.amount ?? errors.amountMinor}
              id="transaction-amount"
              inputMode="decimal"
              label={`${text.amount}, ${amount.currency}`}
              name="amount"
            />
            <TextField
              defaultValue={date}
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
              defaultValue={categoryId ?? ''}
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
