import { expect, test } from 'vitest'

import { findIrregular } from '@hooks/useIncome/useIncome.utils'
import type { TPayment } from '@hooks/usePaymentActions/usePaymentActions.types'
import { toPaymentRows, toPaymentState } from '@hooks/usePaymentActions/usePaymentActions.utils'

import { paymentDialogMessages } from '@components/PaymentDialog/PaymentDialog.messages'
import {
  toDifference,
  toMonthOf,
  toNextText,
  toPlanText,
  validatePayment,
} from '@components/PaymentDialog/PaymentDialog.utils'
import { sourceFormMessages } from '@components/SourceForm/SourceForm.messages'
import { readSource, validateSource } from '@components/SourceForm/SourceForm.utils'

import { toIncomeLead } from '@views/IncomeView/sections/MonthIncome/MonthIncome.utils'
import { toBillsLead } from '@views/RecurringExpensesView/sections/Bills/Bills.utils'

const toMoney = (amountMinor: number) => ({ amountMinor, currency: 'PLN' })

const payment = (values: Partial<TPayment> = {}): TPayment => ({
  confirmedAmount: null,
  confirmedDate: null,
  confirmedTransactionId: null,
  dueDate: '2027-01-15',
  id: 'electricity-01',
  plannedAmount: toMoney(21000),
  sourceId: 'electricity',
  sourceType: 'EXPENSE',
  status: 'PLANNED',
  title: 'Electricity',
  yearMonth: '2027-01',
  ...values,
})

const source = {
  active: true,
  categoryId: null,
  dayOfMonth: 15,
  expectedAmount: toMoney(21000),
  id: 'electricity',
  name: 'Electricity',
}

const paid = {
  amount: toMoney(19640),
  categoryId: null,
  categoryName: null,
  date: '2027-01-13',
  id: 'paid',
  note: null,
  recurring: true,
  title: 'Electricity',
  type: 'EXPENSE' as const,
}

const confirmed = payment({ confirmedTransactionId: 'paid', status: 'CONFIRMED' })

test('a payment whose transaction was deleted waits again', () => {
  expect(toPaymentState(payment())).toBe('planned')
  expect(toPaymentState(confirmed)).toBe('confirmed')
  expect(toPaymentState(payment({ status: 'CONFIRMED' }))).toBe('planned')
  expect(toPaymentState(payment({ status: 'SKIPPED' }))).toBe('skipped')
})

test('shows what was paid, and only bills that still exist or were confirmed', () => {
  expect(toPaymentRows([confirmed], [source], [paid])).toEqual([
    { paid, payment: confirmed, source, state: 'confirmed' },
  ])
  expect(toPaymentRows([confirmed], [source], [])[0]?.paid).toBeUndefined()
  expect(toPaymentRows([payment()], [], [])).toEqual([])
  expect(toPaymentRows([confirmed], [], [paid])).toHaveLength(1)
})

test('adds up what waits and leaves out skipped bills', () => {
  const skipped = payment({ sourceId: 'phone', status: 'SKIPPED' })
  const bills = toPaymentRows([payment(), confirmed, skipped], [source, { ...source, id: 'phone' }], [paid])

  expect(toBillsLead(bills, 'PLN')).toEqual({
    description: '210.00 PLN of 420.00 PLN planned is confirmed',
    title: '210.00 PLN to confirm',
  })
})

test('describes the plan and the difference', () => {
  expect(toPlanText(payment())).toBe('Planned: 210.00 PLN on 15 January. Change anything that was different.')
  expect(toDifference('196.40', payment())).toBe('13.60 less than planned')
  expect(toDifference('220', payment())).toBe('10.00 more than planned')
  expect(toDifference('210', payment())).toBeUndefined()
  expect(toDifference('abc', payment())).toBeUndefined()
  expect(toMonthOf(payment({ yearMonth: '2026-12' }), 1)).toBe('January')
  expect(toNextText(payment())).toBe('The next one stays planned for February, 210.00 PLN.')
})

test('checks a confirmed payment', () => {
  const validate = validatePayment
  const text = paymentDialogMessages.EXPENSE

  expect(validate({ amountMinor: 100, paidDate: '2027-01-13' }, '2027-01-13', text)).toBeUndefined()
  expect(validate({ amountMinor: Number.NaN, paidDate: '2027-01-14' }, '2027-01-13', text)).toEqual({
    amount: text.amountError,
    paidDate: text.futureError,
  })
})

test('reads and checks a regular payment', () => {
  const data = new FormData()
  data.set('name', ' Rent ')
  data.set('amount', '2 400')
  data.set('dayOfMonth', '5')
  const values = readSource(data, 'PLN')

  expect(values).toEqual({ categoryId: '', dayOfMonth: 5, expectedAmountMinor: 240000, name: 'Rent', note: '' })
  expect(validateSource(values, sourceFormMessages)).toBeUndefined()
  expect(validateSource({ ...values, dayOfMonth: 32, name: '' }, sourceFormMessages)).toEqual({
    dayOfMonth: 'Enter a day from 1 to 31',
    name: 'Enter a name',
  })
})

test('keeps income that is not planned this month apart', () => {
  const salary = payment({ confirmedTransactionId: 'paid', sourceType: 'INCOME', status: 'CONFIRMED' })
  const sold = { ...paid, amount: toMoney(5000), id: 'sold', title: 'Sold a bike' }
  const rows = toPaymentRows(
    [salary, payment({ id: 'skipped', status: 'SKIPPED' })],
    [{ ...source, note: null }],
    [paid],
  )

  expect(findIrregular(rows, [paid, sold])).toEqual([sold])
  expect(toIncomeLead({ received: [paid, sold], rows }, { currency: 'PLN', month: 'January' })).toEqual({
    description: 'of 210.00 PLN planned in January',
    title: '246.40 PLN received',
  })
})
