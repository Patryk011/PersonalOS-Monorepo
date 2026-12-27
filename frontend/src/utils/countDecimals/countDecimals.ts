export const countDecimals = (currency: string) =>
  new Intl.NumberFormat('en-GB', { currency, style: 'currency' }).resolvedOptions().maximumFractionDigits ?? 0
