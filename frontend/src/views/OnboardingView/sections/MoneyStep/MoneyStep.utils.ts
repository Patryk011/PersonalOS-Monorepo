import { readMoney } from '@utils/readMoney/readMoney'

import type { TFormErrors } from '@hooks/useFormSubmit/useFormSubmit.types'
import type { IMoneyValues } from '@hooks/useOnboarding/useOnboarding.types'

import { moneyStepText } from './MoneyStep.consts'

const ordinals = new Intl.PluralRules('en', { type: 'ordinal' })

const suffixes: Partial<Record<Intl.LDMLPluralRule, string>> = { few: 'rd', one: 'st', two: 'nd' }

export const monthDayOptions = Array.from({ length: 31 }, (_, index) => ({
  label: `${index + 1}${suffixes[ordinals.select(index + 1)] ?? 'th'}`,
  value: index + 1,
}))

const readPayment = (data: FormData, name: string, currency: string) => {
  const amount = String(data.get(name)).trim()
  return amount
    ? { dayOfMonth: Number(data.get(`${name}Day`)), expectedAmountMinor: readMoney(amount, currency) }
    : undefined
}

export const readRegularMoney = (data: FormData, currency: string): IMoneyValues => ({
  income: readPayment(data, 'income', currency),
  rent: readPayment(data, 'rent', currency),
})

export const validateRegularMoney = ({ income, rent }: IMoneyValues): TFormErrors | undefined => {
  const errors: TFormErrors = {
    ...(income && !(income.expectedAmountMinor > 0) && { income: moneyStepText.amountError }),
    ...(rent && !(rent.expectedAmountMinor > 0) && { rent: moneyStepText.amountError }),
  }
  return Object.keys(errors).length > 0 ? errors : undefined
}
