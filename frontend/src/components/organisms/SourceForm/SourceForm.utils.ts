import { readMoney } from '@utils/readMoney/readMoney'

import type { TFormErrors } from '@hooks/useFormSubmit/useFormSubmit.types'

import type { sourceFormMessages } from './SourceForm.messages'
import type { ISourceValues } from './SourceForm.types'

const readText = (data: FormData, name: string) => String(data.get(name) ?? '').trim()

export const readSource = (data: FormData, currency: string): ISourceValues => ({
  categoryId: readText(data, 'category'),
  dayOfMonth: Number(readText(data, 'dayOfMonth')),
  expectedAmountMinor: readMoney(readText(data, 'amount'), currency),
  name: readText(data, 'name'),
  note: readText(data, 'note'),
})

export const validateSource = (
  { dayOfMonth, expectedAmountMinor, name }: ISourceValues,
  messages: typeof sourceFormMessages,
): TFormErrors | undefined => {
  const isDayValid = Number.isInteger(dayOfMonth) && dayOfMonth >= 1 && dayOfMonth <= 31
  const errors: TFormErrors = {
    ...(!name && { name: messages.nameError }),
    ...(!(expectedAmountMinor > 0) && { amount: messages.amountError }),
    ...(!isDayValid && { dayOfMonth: messages.dayError }),
  }
  return Object.keys(errors).length > 0 ? errors : undefined
}
