import { useMutation, useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'

import {
  createContribution,
  createSavingsGoal,
  deleteContribution as removeContribution,
  deleteSavingsGoal,
  getSavingsGoals,
  updateContribution,
  updateSavingsGoal,
} from '@api/savingsGoals/savingsGoals.api'

import type { IContributionChange, IGoalChange, IGoalValues } from './useSavings.types'

export const useSavings = () => {
  const { push } = useRouter()
  const {
    data: goals,
    isLoadingError: hasFailed,
    refetch: retry,
  } = useQuery({ queryFn: getSavingsGoals, queryKey: ['savings-goals'] })
  const { mutateAsync: addGoal } = useMutation({
    mutationFn: ({ targetDate, ...values }: IGoalValues) =>
      createSavingsGoal({ ...values, targetDate: targetDate || null }),
  })
  const { mutateAsync: changeGoal } = useMutation({
    mutationFn: ({ targetDate, ...values }: IGoalChange) =>
      updateSavingsGoal({ ...values, ...(targetDate ? { targetDate } : { clearTargetDate: true }) }),
  })
  const { mutateAsync: changeMonthlyPlan } = useMutation({
    mutationFn: updateSavingsGoal,
    onSuccess: () => push('/finance/savings'),
  })
  const { mutateAsync: deleteGoal } = useMutation({ mutationFn: deleteSavingsGoal })
  const { mutateAsync: addContribution } = useMutation({ mutationFn: createContribution })
  const { mutateAsync: changeContribution } = useMutation({
    mutationFn: ({ amountMinor, confirmed, contribution: { goalId, id }, date }: IContributionChange) =>
      updateContribution({ amountMinor, confirmed, date, goalId, id }),
  })
  const { mutateAsync: deleteContribution } = useMutation({ mutationFn: removeContribution })

  return {
    addContribution,
    addGoal,
    changeContribution,
    changeGoal,
    changeMonthlyPlan,
    deleteContribution,
    deleteGoal,
    goals,
    hasFailed,
    retry,
  }
}
