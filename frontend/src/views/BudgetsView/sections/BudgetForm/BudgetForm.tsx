import { toAmountText } from '@utils/toAmountText/toAmountText'

import { TextField } from '@molecules/TextField/TextField'

import { Form } from '@components/Form/Form'

import { budgetFormText, longestCategory } from './BudgetForm.consts'
import type { IBudgetFormProps } from './BudgetForm.types'
import { readBudget, validateBudget } from './BudgetForm.utils'

export const BudgetForm = ({ budget, currency, month, onSave, secondaryAction, submitLabel }: IBudgetFormProps) => {
  const usedCurrency = budget?.limit.currency ?? currency

  const handleSubmit = async (data: FormData) => {
    const values = readBudget(data, usedCurrency)
    const errors = validateBudget(values)
    if (errors) {
      return errors
    }
    await onSave(values)
  }

  return (
    <Form actionsLayout="dialog" onSubmit={handleSubmit} secondaryAction={secondaryAction} submitLabel={submitLabel}>
      {(errors) => (
        <>
          <TextField
            autoComplete="off"
            defaultValue={budget?.categoryName}
            error={errors.name}
            id="category-name"
            label={budgetFormText.name}
            maxLength={longestCategory}
            name="name"
          />
          <TextField
            autoComplete="off"
            defaultValue={
              budget && budget.limit.amountMinor > 0 ? toAmountText(budget.limit.amountMinor, usedCurrency) : ''
            }
            error={errors.limit ?? errors.limitMinor ?? errors.monthlyLimitMinor}
            hint={`Starts in ${month}. Leave it empty for no limit.`}
            id="category-limit"
            inputMode="decimal"
            label={`${budgetFormText.limit}, ${usedCurrency}`}
            name="limit"
          />
        </>
      )}
    </Form>
  )
}
