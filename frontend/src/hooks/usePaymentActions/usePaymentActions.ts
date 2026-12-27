import { apiRequest } from '@services/api/apiRequest'

import type { IPaymentValues } from './usePaymentActions.types'

export const usePaymentActions = (refresh: () => Promise<void>) => {
  const confirmPayment = async (id: string, values: IPaymentValues) => {
    await apiRequest('post', '/api/v1/finance/planned-payments/{id}/confirm', values, id)
    await refresh()
  }

  const skipPayment = async (id: string) => {
    await apiRequest('post', '/api/v1/finance/planned-payments/{id}/skip', undefined, id)
    await refresh()
  }

  const reopenPayment = async (id: string) => {
    await apiRequest('post', '/api/v1/finance/planned-payments/{id}/reopen', undefined, id)
    await refresh()
  }

  return { confirmPayment, reopenPayment, skipPayment }
}
