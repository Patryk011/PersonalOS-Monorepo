import { findMonthStart } from '@utils/findMonthStart/findMonthStart'
import { toMonthKey } from '@utils/toMonthKey/toMonthKey'

import { kindNames } from '../TransactionJournal/TransactionJournal.consts'
import type { IFilters } from '../TransactionJournal/TransactionJournal.types'
import { monthsBack } from './FilterForm.consts'

export const toMonthOptions = (today: Date) =>
  Array.from({ length: monthsBack }, (_, index) => findMonthStart(today, -index)).map((start) => ({
    label: start.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
    value: toMonthKey(start),
  }))

const kinds = (['expense', 'income', 'savings'] as const).map((value) => ({ label: kindNames[value], value }))

export const toKindOptions = (allLabel: string) => [{ label: allLabel, value: '' }, ...kinds]

export const readFilters = (data: FormData, today: Date): IFilters => {
  const month = String(data.get('month'))
  return {
    categoryId: String(data.get('category')) || undefined,
    kind: kinds.find(({ value }) => value === data.get('kind'))?.value,
    month: month === toMonthKey(today) ? undefined : month,
  }
}
