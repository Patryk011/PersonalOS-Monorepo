import { expect, test } from 'vitest'

import { toSteps } from '@views/OnboardingView/OnboardingView.utils'
import { validateDay } from '@views/OnboardingView/sections/DayStep/DayStep.utils'
import { toSessionOptions } from '@views/OnboardingView/sections/FocusStep/FocusStep.utils'
import {
  monthDayOptions,
  readRegularMoney,
  validateRegularMoney,
} from '@views/OnboardingView/sections/MoneyStep/MoneyStep.utils'

const day = { dayEndTime: '22:30', dayStartTime: '07:00', lunchEndTime: '13:00', lunchStartTime: '12:00' }

const toForm = (values: Record<string, string>) => {
  const data = new FormData()
  Object.entries(values).forEach(([name, value]) => data.set(name, value))
  return data
}

test('leaves out the steps of areas that are off', () => {
  expect(toSteps(['FOCUS', 'FINANCE'])).toEqual(['areas', 'day', 'focus', 'money'])
  expect(toSteps(['MEDITATION'])).toEqual(['areas', 'day'])
})

test('checks the times of a normal day', () => {
  expect(validateDay(day)).toBeUndefined()
  expect(validateDay({ ...day, lunchEndTime: '', lunchStartTime: '' })).toBeUndefined()
  expect(Object.keys(validateDay({ ...day, dayEndTime: '06:00', lunchStartTime: '' }) ?? {})).toEqual([
    'dayEndTime',
    'lunchStartTime',
  ])
  expect(Object.keys(validateDay({ ...day, lunchEndTime: '' }) ?? {})).toEqual(['lunchEndTime'])
})

test('keeps the daily focus within the 16 hours the API accepts', () => {
  expect(toSessionOptions(3000)).toHaveLength(12)
  expect(toSessionOptions(7200)).toHaveLength(8)
})

test('reads only the amounts that were entered', () => {
  const money = readRegularMoney(toForm({ income: '8,500.00', incomeDay: '10', rent: '', rentDay: '1' }), 'PLN')

  expect(money).toEqual({ income: { dayOfMonth: 10, expectedAmountMinor: 850_000 }, rent: undefined })
  expect(validateRegularMoney(money)).toBeUndefined()
  expect(validateRegularMoney({ rent: { dayOfMonth: 1, expectedAmountMinor: Number.NaN } })).toHaveProperty('rent')
})

test('names the days of the month', () => {
  expect([1, 2, 3, 10, 11, 12, 13, 21, 22, 23, 31].map((value) => monthDayOptions[value - 1]?.label)).toEqual([
    '1st',
    '2nd',
    '3rd',
    '10th',
    '11th',
    '12th',
    '13th',
    '21st',
    '22nd',
    '23rd',
    '31st',
  ])
})
