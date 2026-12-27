import { useState } from 'react'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { AmountField } from '@molecules/AmountField/AmountField'
import { Choices } from '@molecules/Choices/Choices'
import { TextField } from '@molecules/TextField/TextField'

import { Form } from '@components/Form/Form'

import { longestCategory, longestNote, newCategory } from './ExpenseForm.consts'
import { expenseFormMessages } from './ExpenseForm.messages'
import type { IExpenseFormProps } from './ExpenseForm.types'
import { readExpense, validateExpense } from './ExpenseForm.utils'

import styles from './ExpenseForm.module.scss'

export const ExpenseForm = ({ categories, currency, messages, onCancel, onSave, today }: IExpenseFormProps) => {
  const [clientId] = useState(() => crypto.randomUUID())
  const [choice, setChoice] = useState(categories.at(0)?.id ?? newCategory)

  const text = { ...expenseFormMessages, ...messages }
  const isNewCategory = choice === newCategory

  const handleSubmit = async (data: FormData) => {
    const expense = readExpense(data, currency, isNewCategory ? undefined : choice)
    const errors = validateExpense(expense, today, text)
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
          {text.cancel}
        </Button>
      }
      submitLabel={text.save}
    >
      {(errors) => (
        <>
          <AmountField
            currency={currency}
            error={errors.amount ?? errors.amountMinor}
            id="expense-amount"
            label={text.amount}
            name="amount"
          />
          <div className={styles.category}>
            {categories.length > 0 && (
              <>
                <Typography aria-hidden="true" as="p" variant="labelMd">
                  {text.category}
                </Typography>
                <Choices
                  legend={text.category}
                  name="category"
                  onChange={setChoice}
                  options={[
                    ...categories.map(({ id, name }) => ({ label: name, value: id })),
                    { label: text.newCategory, value: newCategory },
                  ]}
                  value={choice}
                />
                <Typography as="p" tone="secondary" variant="bodySm">
                  {text.categoryHint}
                </Typography>
              </>
            )}
            {isNewCategory && (
              <TextField
                autoComplete="off"
                error={errors.categoryName ?? errors.name}
                id="expense-category"
                label={categories.length > 0 ? text.categoryName : text.category}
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
              label={text.date}
              max={today}
              name="date"
              type="date"
            />
            <TextField
              autoComplete="off"
              error={errors.title}
              id="expense-note"
              label={text.note}
              maxLength={longestNote}
              name="note"
            />
          </div>
        </>
      )}
    </Form>
  )
}
