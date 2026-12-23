import { expect, test } from 'vitest'

import { toDataAttributes } from '@utils/toDataAttributes/toDataAttributes'

test('only set values become data attributes', () => {
  expect(toDataAttributes({ active: true, open: false, tone: undefined, variant: 'primary' })).toEqual({
    'data-active': '',
    'data-variant': 'primary',
  })
})
