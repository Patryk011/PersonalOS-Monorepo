import { toAmountText } from '@utils/toAmountText/toAmountText'

import { TextField } from '@molecules/TextField/TextField'

import { Form } from '@components/Form/Form'

import { goalFormText, longestGoalName } from './GoalForm.consts'
import type { IGoalFormProps } from './GoalForm.types'
import { readGoal, validateGoal } from './GoalForm.utils'

import styles from './GoalForm.module.scss'

export const GoalForm = ({ currency, goal, onSave, secondaryAction, submitLabel }: IGoalFormProps) => {
  const usedCurrency = goal?.targetAmount.currency ?? currency
  const monthlyMinor = goal?.monthlyPlan.amountMinor ?? 0

  const handleSubmit = async (data: FormData) => {
    const values = readGoal(data, usedCurrency)
    const errors = validateGoal(values)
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
            defaultValue={goal?.name}
            error={errors.name}
            id="goal-name"
            label={goalFormText.name}
            maxLength={longestGoalName}
            name="name"
          />
          <div className={styles.pair}>
            <TextField
              autoComplete="off"
              defaultValue={goal && toAmountText(goal.targetAmount.amountMinor, usedCurrency)}
              error={errors.target ?? errors.targetAmountMinor}
              id="goal-target"
              inputMode="decimal"
              label={`${goalFormText.target}, ${usedCurrency}`}
              name="target"
            />
            <TextField
              defaultValue={goal?.targetDate ?? ''}
              error={errors.targetDate}
              id="goal-date"
              label={goalFormText.date}
              name="targetDate"
              type="date"
            />
          </div>
          <TextField
            autoComplete="off"
            defaultValue={monthlyMinor > 0 ? toAmountText(monthlyMinor, usedCurrency) : ''}
            error={errors.monthly ?? errors.monthlyPlanMinor}
            hint={goalFormText.monthlyHint}
            id="goal-monthly"
            inputMode="decimal"
            label={`${goalFormText.monthly}, ${usedCurrency}`}
            name="monthly"
          />
        </>
      )}
    </Form>
  )
}
