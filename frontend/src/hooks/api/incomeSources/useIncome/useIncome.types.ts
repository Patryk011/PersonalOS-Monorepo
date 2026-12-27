import type { TSchemas } from '@api/api.types'

import type { IPaymentRow } from '@hooks/api/plannedPayments/usePaymentActions/usePaymentActions.types'

export type TIncomeSource = TSchemas['IncomeSourceResponse']

export type TIncomeRow = IPaymentRow<TIncomeSource>

export interface IIncomeSourceValues {
  dayOfMonth: number
  expectedAmountMinor: number
  name: string
  note: string
}

export interface IIncomeSourceChange extends IIncomeSourceValues {
  id: string
}
