import { readMoney } from '@utils/readMoney/readMoney'

import type { IBudgetValues } from '@hooks/api/categories/useBudgets/useBudgets.types'
import type { TFormErrors } from '@hooks/useFormSubmit/useFormSubmit.types'

import { budgetFormText } from './BudgetForm.consts'

export const readBudget = (data: FormData, currency: string): IBudgetValues => {
  const limit = String(data.get('limit') ?? '').trim()
  return {
    limitMinor: limit ? readMoney(limit, currency) : 0,
    name: String(data.get('name') ?? '').trim(),
  }
}

export const validateBudget = ({ limitMinor, name }: IBudgetValues): TFormErrors | undefined => {
  const errors: TFormErrors = {
    ...(!name && { name: budgetFormText.nameError }),
    ...(Number.isNaN(limitMinor) && { limit: budgetFormText.limitError }),
  }
  return Object.keys(errors).length > 0 ? errors : undefined
}
