import { findMonthStart } from '@utils/findMonthStart/findMonthStart'
import { toMonthKey } from '@utils/toMonthKey/toMonthKey'

import { apiRequest } from '@services/api/apiRequest'

import { useLoad } from '../useLoad/useLoad'
import { usePaymentActions } from '../usePaymentActions/usePaymentActions'
import { toPaymentRows } from '../usePaymentActions/usePaymentActions.utils'
import type { TTransactionValues } from '../useTransactions/useTransactions.types'
import type { IIncomeSourceValues } from './useIncome.types'
import { findIrregular } from './useIncome.utils'

const loadReceived = (day: Date) =>
  apiRequest('get', '/api/v1/finance/transactions', { month: toMonthKey(day), type: 'INCOME' })

export const useIncome = (today: Date) => {
  const loadIncome = async () => {
    const [sources, payments, received, receivedEarlier] = await Promise.all([
      apiRequest('get', '/api/v1/finance/income-sources'),
      apiRequest('get', '/api/v1/finance/planned-payments', { month: toMonthKey(today) }),
      loadReceived(today),
      loadReceived(findMonthStart(today, -1)),
    ])
    const rows = toPaymentRows(
      payments.filter(({ sourceType }) => sourceType === 'INCOME'),
      sources,
      [...received, ...receivedEarlier],
    )
    return { irregular: findIrregular(rows, received), received, rows }
  }

  const { data, hasFailed, retry, update } = useLoad(loadIncome)

  const refresh = () => loadIncome().then((income) => update(() => income), retry)

  const actions = usePaymentActions(refresh)

  const addSource = async ({ dayOfMonth, expectedAmountMinor, name, note }: IIncomeSourceValues) => {
    await apiRequest('post', '/api/v1/finance/income-sources', { dayOfMonth, expectedAmountMinor, name, note })
    await refresh()
  }

  const changeSource = async (id: string, { dayOfMonth, expectedAmountMinor, name, note }: IIncomeSourceValues) => {
    const change = { dayOfMonth, expectedAmountMinor, name, note }
    await apiRequest('patch', '/api/v1/finance/income-sources/{id}', change, id)
    await refresh()
  }

  const deleteSource = async (id: string) => {
    await apiRequest('delete', '/api/v1/finance/income-sources/{id}', undefined, id)
    await refresh()
  }

  const addIrregular = async ({ amountMinor, date, title }: TTransactionValues) => {
    await apiRequest('post', '/api/v1/finance/transactions', { amountMinor, date, title, type: 'INCOME' })
    await refresh()
  }

  const changeIrregular = async (id: string, change: TTransactionValues) => {
    await apiRequest('patch', '/api/v1/finance/transactions/{id}', change, id)
    await refresh()
  }

  const deleteIrregular = async (id: string) => {
    await apiRequest('delete', '/api/v1/finance/transactions/{id}', undefined, id)
    await refresh()
  }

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
