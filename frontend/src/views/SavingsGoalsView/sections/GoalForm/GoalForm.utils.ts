import { readMoney } from '@utils/readMoney/readMoney'

import type { IGoalValues } from '@hooks/api/savingsGoals/useSavings/useSavings.types'
import type { TFormErrors } from '@hooks/useFormSubmit/useFormSubmit.types'

import { goalFormText } from './GoalForm.consts'

const readText = (data: FormData, name: string) => String(data.get(name) ?? '').trim()

export const readGoal = (data: FormData, currency: string): IGoalValues => ({
  monthlyPlanMinor: readText(data, 'monthly') ? readMoney(readText(data, 'monthly'), currency) : 0,
  name: readText(data, 'name'),
  targetAmountMinor: readMoney(readText(data, 'target'), currency),
  targetDate: readText(data, 'targetDate'),
})

export const validateGoal = ({ monthlyPlanMinor, name, targetAmountMinor }: IGoalValues): TFormErrors | undefined => {
  const errors: TFormErrors = {
    ...(!name && { name: goalFormText.nameError }),
    ...(!(targetAmountMinor > 0) && { target: goalFormText.targetError }),
    ...(Number.isNaN(monthlyPlanMinor) && { monthly: goalFormText.monthlyError }),
  }
  return Object.keys(errors).length > 0 ? errors : undefined
}
