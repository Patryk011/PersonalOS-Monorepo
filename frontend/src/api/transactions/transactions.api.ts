import { axiosInstance } from '@api/axiosInstance/axiosInstance'

import type {
  TCreateTransactionParams,
  TCreateTransactionResponse,
  TDeleteTransactionParams,
  TGetTransactionsParams,
  TGetTransactionsResponse,
  TUpdateTransactionParams,
  TUpdateTransactionResponse,
} from './transactions.api.types'

export const getTransactions = (params?: TGetTransactionsParams) =>
  axiosInstance.get<TGetTransactionsResponse>('/finance/transactions', { params }).then((response) => response.data)

export const createTransaction = (params: TCreateTransactionParams) =>
  axiosInstance.post<TCreateTransactionResponse>('/finance/transactions', params).then((response) => response.data)

export const updateTransaction = ({ id, ...params }: TUpdateTransactionParams) =>
  axiosInstance
    .patch<TUpdateTransactionResponse>(`/finance/transactions/${id}`, params)
    .then((response) => response.data)

export const deleteTransaction = ({ id }: TDeleteTransactionParams) =>
  axiosInstance.delete(`/finance/transactions/${id}`).then(() => undefined)
