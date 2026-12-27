import type { TSchemas } from '@services/api/api.types'

import type { IPaymentRow } from '../usePaymentActions/usePaymentActions.types'

export type TIncomeSource = TSchemas['IncomeSourceResponse']

export type TIncomeRow = IPaymentRow<TIncomeSource>

export interface IIncomeSourceValues {
  dayOfMonth: number
  expectedAmountMinor: number
  name: string
  note: string
}
