export const formatMoney = (amountMinor: number, currency: string) => {
  const { maximumFractionDigits = 0 } = new Intl.NumberFormat('en-GB', {
    currency,
    style: 'currency',
  }).resolvedOptions()
  const amount = (amountMinor / 10 ** maximumFractionDigits).toLocaleString('en-GB', {
    minimumFractionDigits: maximumFractionDigits,
  })
  return `${amount} ${currency}`
}
