import { axiosInstance } from '@api/axiosInstance/axiosInstance'

import type {
  TCreateContributionParams,
  TCreateContributionResponse,
  TCreateSavingsGoalParams,
  TCreateSavingsGoalResponse,
  TDeleteContributionParams,
  TDeleteSavingsGoalParams,
  TGetSavingsGoalsResponse,
  TUpdateContributionParams,
  TUpdateContributionResponse,
  TUpdateSavingsGoalParams,
  TUpdateSavingsGoalResponse,
} from './savingsGoals.api.types'

export const getSavingsGoals = () =>
  axiosInstance.get<TGetSavingsGoalsResponse>('/finance/savings-goals').then((response) => response.data)

export const createSavingsGoal = (params: TCreateSavingsGoalParams) =>
  axiosInstance.post<TCreateSavingsGoalResponse>('/finance/savings-goals', params).then((response) => response.data)

export const updateSavingsGoal = ({ id, ...params }: TUpdateSavingsGoalParams) =>
  axiosInstance
    .patch<TUpdateSavingsGoalResponse>(`/finance/savings-goals/${id}`, params)
    .then((response) => response.data)

export const deleteSavingsGoal = ({ id }: TDeleteSavingsGoalParams) =>
  axiosInstance.delete(`/finance/savings-goals/${id}`).then(() => undefined)

export const createContribution = ({ id, ...params }: TCreateContributionParams) =>
  axiosInstance
    .post<TCreateContributionResponse>(`/finance/savings-goals/${id}/contributions`, params)
    .then((response) => response.data)

export const updateContribution = ({ goalId, id, ...params }: TUpdateContributionParams) =>
  axiosInstance
    .patch<TUpdateContributionResponse>(`/finance/savings-goals/${goalId}/contributions/${id}`, params)
    .then((response) => response.data)

export const deleteContribution = ({ id }: TDeleteContributionParams) =>
  axiosInstance.delete(`/finance/savings-contributions/${id}`).then(() => undefined)
