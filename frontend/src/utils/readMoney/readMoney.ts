import { countDecimals } from '../countDecimals/countDecimals'
import { readNumber } from '../readNumber/readNumber'

export const readMoney = (value: string, currency: string) => {
  const text = value.replaceAll(/\s/g, '')
  const isGrouped = /^\d{1,3}(?:,\d{3})+(?:\.\d+)?$/.test(text)
  const amountMinor = readNumber(isGrouped ? text.replaceAll(',', '') : text) * 10 ** countDecimals(currency)
  const rounded = Math.round(amountMinor)
  return Math.abs(amountMinor - rounded) < 0.01 && Number.isSafeInteger(rounded) ? rounded : Number.NaN
}
