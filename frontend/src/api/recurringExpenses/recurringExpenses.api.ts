import { axiosInstance } from '@api/axiosInstance/axiosInstance'

import type {
  TCreateRecurringExpenseParams,
  TCreateRecurringExpenseResponse,
  TDeleteRecurringExpenseParams,
  TGetRecurringExpensesResponse,
  TUpdateRecurringExpenseParams,
  TUpdateRecurringExpenseResponse,
} from './recurringExpenses.api.types'

export const getRecurringExpenses = () =>
  axiosInstance.get<TGetRecurringExpensesResponse>('/finance/recurring-expenses').then((response) => response.data)

export const createRecurringExpense = (params: TCreateRecurringExpenseParams) =>
  axiosInstance
    .post<TCreateRecurringExpenseResponse>('/finance/recurring-expenses', params)
    .then((response) => response.data)

export const updateRecurringExpense = ({ id, ...params }: TUpdateRecurringExpenseParams) =>
  axiosInstance
    .patch<TUpdateRecurringExpenseResponse>(`/finance/recurring-expenses/${id}`, params)
    .then((response) => response.data)

export const deleteRecurringExpense = ({ id }: TDeleteRecurringExpenseParams) =>
  axiosInstance.delete(`/finance/recurring-expenses/${id}`).then(() => undefined)
