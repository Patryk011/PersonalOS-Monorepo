import { getCategories } from '@api/categories/categories.api'
import { getPlannedPayments } from '@api/plannedPayments/plannedPayments.api'
import { getRecurringExpenses } from '@api/recurringExpenses/recurringExpenses.api'

import { toPaymentRows } from '@hooks/api/plannedPayments/usePaymentActions/usePaymentActions.utils'

export const loadBills = async (month: string) => {
  const [categories, sources, payments] = await Promise.all([
    getCategories(),
    getRecurringExpenses(),
    getPlannedPayments({ month }),
  ])
  const bills = payments.filter(({ sourceType }) => sourceType === 'EXPENSE')
  return { bills: toPaymentRows(bills, sources), categories }
}
