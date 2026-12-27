import { useState } from 'react'

import { Button } from '@ui/Button/Button'
import { TextField } from '@ui/TextField/TextField'
import { Typography } from '@ui/Typography/Typography'

import { AmountField } from '@components/AmountField/AmountField'
import { Choices } from '@components/Choices/Choices'
import { Form } from '@components/Form/Form'

import { expenseFormText, longestCategory, longestNote, newCategory } from './ExpenseForm.consts'
import type { IExpenseFormProps } from './ExpenseForm.types'
import { readExpense, validateExpense } from './ExpenseForm.utils'

import styles from './ExpenseForm.module.scss'

export const ExpenseForm = ({ categories, currency, onCancel, onSave, today }: IExpenseFormProps) => {
  const [clientId] = useState(() => crypto.randomUUID())
  const [choice, setChoice] = useState(categories.at(0)?.id ?? newCategory)

  const isNewCategory = choice === newCategory

  const handleSubmit = async (data: FormData) => {
    const expense = readExpense(data, currency, isNewCategory ? undefined : choice)
    const errors = validateExpense(expense, today)
    if (errors) {
      return errors
    }
    await onSave({ ...expense, clientId })
  }

  return (
    <Form
      actionsLayout="dialog"
      onSubmit={handleSubmit}
      secondaryAction={
        <Button onClick={onCancel} variant="secondary">
          {expenseFormText.cancel}
        </Button>
      }
      submitLabel={expenseFormText.save}
    >
      {(errors) => (
        <>
          <AmountField
            currency={currency}
            error={errors.amount ?? errors.amountMinor}
            id="expense-amount"
            label={expenseFormText.amount}
            name="amount"
          />
          <div className={styles.category}>
            {categories.length > 0 && (
              <>
                <Typography aria-hidden="true" as="p" variant="labelMd">
                  {expenseFormText.category}
                </Typography>
                <Choices
                  legend={expenseFormText.category}
                  name="category"
                  onChange={setChoice}
                  options={[
                    ...categories.map(({ id, name }) => ({ label: name, value: id })),
                    { label: expenseFormText.newCategory, value: newCategory },
                  ]}
                  value={choice}
                />
                <Typography as="p" tone="secondary" variant="bodySm">
                  {expenseFormText.categoryHint}
                </Typography>
              </>
            )}
            {isNewCategory && (
              <TextField
                autoComplete="off"
                error={errors.categoryName ?? errors.name}
                id="expense-category"
                label={categories.length > 0 ? expenseFormText.categoryName : expenseFormText.category}
                maxLength={longestCategory}
                name="categoryName"
              />
            )}
          </div>
          <div className={styles.pair}>
            <TextField
              defaultValue={today}
              error={errors.date}
              id="expense-date"
              label={expenseFormText.date}
              max={today}
              name="date"
              type="date"
            />
            <TextField
              autoComplete="off"
              error={errors.title}
              id="expense-note"
              label={expenseFormText.note}
              maxLength={longestNote}
              name="note"
            />
          </div>
        </>
      )}
    </Form>
  )
}
