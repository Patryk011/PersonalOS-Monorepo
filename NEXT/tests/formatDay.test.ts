import { expect, test } from 'vitest'

import { formatDay } from '@utils/formatDay/formatDay'

test('a day reads as in the design', () => {
  expect(formatDay(new Date(2027, 0, 13))).toBe('Wednesday, 13 January')
})
