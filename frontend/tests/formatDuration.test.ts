import { expect, test } from 'vitest'

import { formatDuration } from '@utils/formatDuration/formatDuration'

test.each([
  [0, '0 min'],
  [59, '0 min'],
  [1200, '20 min'],
  [3600, '1 h'],
  [10_080, '2 h 48 min'],
])('%i seconds read as %s', (seconds, text) => {
  expect(formatDuration(seconds)).toBe(text)
})
