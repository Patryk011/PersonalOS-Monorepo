import { expect, test } from 'vitest'

import { validateEmail } from '@utils/validateEmail/validateEmail'

test('an email needs a name, an @ and a full domain', () => {
  expect(validateEmail('alex@example.com')).toBeUndefined()
  expect(validateEmail('alex@example')).toMatch(/full email address/)
  expect(validateEmail('')).toMatch(/full email address/)
})
