import { formatAmount } from '@utils/formatAmount/formatAmount'
import { formatMoney } from '@utils/formatMoney/formatMoney'

import type { TGoal } from '@hooks/api/savingsGoals/useSavings/useSavings.types'

import { contributionFormText } from './ContributionForm.consts'

export const toSavedText = ({ name, savedAmount, targetAmount }: TGoal) => {
  const saved = formatAmount(savedAmount.amountMinor, savedAmount.currency)
  return `${name}, ${saved} of ${formatMoney(targetAmount.amountMinor, targetAmount.currency)}`
}

export const toResultText = ({ savedAmount, targetAmount }: TGoal, addedMinor: number, isPlanned: boolean) => {
  if (isPlanned) {
    return contributionFormText.planned
  }
  const total = savedAmount.amountMinor + (addedMinor > 0 ? addedMinor : 0)
  const percent = Math.round((total / targetAmount.amountMinor) * 100)
  return `After this: ${formatMoney(total, savedAmount.currency)}, ${percent}%.`
}
