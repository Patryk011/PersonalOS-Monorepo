import { useRouter } from 'next/navigation'

import { apiRequest } from '@services/api/apiRequest'

import { useLoad } from '../useLoad/useLoad'
import type { IContributionValues, IGoalValues, TContribution } from './useSavings.types'

const loadGoals = () => apiRequest('get', '/api/v1/finance/savings-goals').then((goals) => ({ goals }))

export const useSavings = () => {
  const { push } = useRouter()
  const { data, hasFailed, retry, update } = useLoad(loadGoals)

  const refresh = () => loadGoals().then((goals) => update(() => goals), retry)

  const addGoal = async ({ targetDate, ...values }: IGoalValues) => {
    await apiRequest('post', '/api/v1/finance/savings-goals', { ...values, targetDate: targetDate || null })
    await refresh()
  }

  const changeGoal = async (id: string, { targetDate, ...values }: IGoalValues) => {
    const change = { ...values, ...(targetDate ? { targetDate } : { clearTargetDate: true }) }
    await apiRequest('patch', '/api/v1/finance/savings-goals/{id}', change, id)
    await refresh()
  }

  const changeMonthlyPlan = async (id: string, monthlyPlanMinor: number) => {
    await apiRequest('patch', '/api/v1/finance/savings-goals/{id}', { monthlyPlanMinor }, id)
    await refresh()
    push('/finance/savings')
  }

  const deleteGoal = async (id: string) => {
    await apiRequest('delete', '/api/v1/finance/savings-goals/{id}', undefined, id)
    await refresh()
  }

  const addContribution = async (goalId: string, values: IContributionValues) => {
    await apiRequest('post', '/api/v1/finance/savings-goals/{id}/contributions', values, goalId)
    await refresh()
  }

  const changeContribution = async (
    { goalId, id }: TContribution,
    { amountMinor, confirmed, date }: IContributionValues,
  ) => {
    const change = { amountMinor, confirmed, date }
    await apiRequest('patch', '/api/v1/finance/savings-goals/{goalId}/contributions/{id}', change, [goalId, id])
    await refresh()
  }

  const deleteContribution = async (id: string) => {
    await apiRequest('delete', '/api/v1/finance/savings-contributions/{id}', undefined, id)
    await refresh()
  }

  return {
    ...data,
    addContribution,
    addGoal,
    changeContribution,
    changeGoal,
    changeMonthlyPlan,
    deleteContribution,
    deleteGoal,
    hasFailed,
    retry,
  }
}
