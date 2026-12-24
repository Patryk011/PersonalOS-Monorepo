import { expect, test } from 'vitest'

import { formatMoney } from '@utils/formatMoney/formatMoney'

test.each([
  [21_000, 'PLN', '210.00 PLN'],
  [123_456_789, 'EUR', '1,234,567.89 EUR'],
  [5, 'PLN', '0.05 PLN'],
  [500, 'JPY', '500 JPY'],
])('%i minor units of %s read as %s', (amountMinor, currency, text) => {
  expect(formatMoney(amountMinor, currency)).toBe(text)
})
