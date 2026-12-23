import { expect, test } from 'vitest'

import { validateEmail } from '@utils/validateEmail/validateEmail'
import { validateNewPassword } from '@utils/validateNewPassword/validateNewPassword'

test('an email needs a name, an @ and a full domain', () => {
  expect(validateEmail('alex@example.com')).toBeUndefined()
  expect(validateEmail('alex@example')).toMatch(/full email address/)
  expect(validateEmail('')).toMatch(/full email address/)
})

test('a new password says how many characters are missing', () => {
  expect(validateNewPassword('123456')).toBe('Add 4 more characters')
  expect(validateNewPassword('123456789')).toBe('Add 1 more character')
  expect(validateNewPassword('1234567890')).toBeUndefined()
})
