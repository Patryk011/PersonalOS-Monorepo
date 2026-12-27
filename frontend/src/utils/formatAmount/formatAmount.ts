import { countDecimals } from '../countDecimals/countDecimals'

export const formatAmount = (amountMinor: number, currency: string) => {
  const decimals = countDecimals(currency)
  return (amountMinor / 10 ** decimals).toLocaleString('en-GB', {
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals,
  })
}
