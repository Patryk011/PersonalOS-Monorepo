import { useMutation, useQuery } from '@tanstack/react-query'

import { toMonthKey } from '@utils/toMonthKey/toMonthKey'

import { createIncomeSource, deleteIncomeSource, updateIncomeSource } from '@api/incomeSources/incomeSources.api'
import { createTransaction, deleteTransaction, updateTransaction } from '@api/transactions/transactions.api'

import { usePaymentActions } from '@hooks/api/plannedPayments/usePaymentActions/usePaymentActions'
import type { TTransactionValues } from '@hooks/api/transactions/useTransactions/useTransactions.types'

import type { IIncomeSourceChange, IIncomeSourceValues } from './useIncome.types'
import { loadIncome } from './useIncome.utils'

export const useIncome = (today: Date) => {
  const month = toMonthKey(today)
  const {
    data,
    isLoadingError: hasFailed,
    refetch: retry,
  } = useQuery({ queryFn: () => loadIncome(month), queryKey: ['income', month] })
  const actions = usePaymentActions()
  const { mutateAsync: addSource } = useMutation({
    mutationFn: ({ dayOfMonth, expectedAmountMinor, name, note }: IIncomeSourceValues) =>
      createIncomeSource({ dayOfMonth, expectedAmountMinor, name, note }),
  })
  const { mutateAsync: changeSource } = useMutation({
    mutationFn: ({ dayOfMonth, expectedAmountMinor, id, name, note }: IIncomeSourceChange) =>
      updateIncomeSource({ dayOfMonth, expectedAmountMinor, id, name, note }),
  })
  const { mutateAsync: deleteSource } = useMutation({ mutationFn: deleteIncomeSource })
  const { mutateAsync: addIrregular } = useMutation({
    mutationFn: ({ amountMinor, date, title }: TTransactionValues) =>
      createTransaction({ amountMinor, date, title, type: 'INCOME' }),
  })
  const { mutateAsync: changeIrregular } = useMutation({ mutationFn: updateTransaction })
  const { mutateAsync: deleteIrregular } = useMutation({ mutationFn: deleteTransaction })

  return {
    ...data,
    ...actions,
    addIrregular,
    addSource,
    changeIrregular,
    changeSource,
    deleteIrregular,
    deleteSource,
    hasFailed,
    retry,
  }
}
