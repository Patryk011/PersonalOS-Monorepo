import { expect, test } from 'vitest'

import { validateNewPassword } from '@utils/validateNewPassword/validateNewPassword'

test('a new password says how many characters are missing', () => {
  expect(validateNewPassword('123456')).toBe('Add 4 more characters')
  expect(validateNewPassword('123456789')).toBe('Add 1 more character')
  expect(validateNewPassword('1234567890')).toBeUndefined()
})
