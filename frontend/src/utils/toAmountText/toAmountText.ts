import { countDecimals } from '../countDecimals/countDecimals'

export const toAmountText = (amountMinor: number, currency: string) => {
  const decimals = countDecimals(currency)
  return (amountMinor / 10 ** decimals).toFixed(decimals)
}
