import { expect, test } from 'vitest'

import { CApiError } from '@services/api/CApiError'

import { toFormErrors } from '@hooks/useFormSubmit/useFormSubmit.utils'

test('an API error lands on the field it is about', () => {
  const field = { code: 'EMAIL', field: 'email', message: 'Wrong email' }

  expect(toFormErrors(new CApiError(400, { code: 'VALIDATION_ERROR', errors: [field] }))).toEqual({
    email: 'Wrong email',
  })
  expect(toFormErrors(new CApiError(401, { code: 'INVALID_CREDENTIALS', detail: 'No match' }))).toEqual({
    password: 'No match',
  })
  expect(toFormErrors(new CApiError(429, { code: 'RATE_LIMIT_EXCEEDED', detail: 'Too many' }))).toEqual({
    form: 'Too many',
  })
})

test('a server failure and a lost connection never show technical text', () => {
  expect(toFormErrors(new CApiError(502)).form).toMatch(/on our side/)
  expect(toFormErrors(new TypeError('fetch failed')).form).toMatch(/could not reach the server/)
})
