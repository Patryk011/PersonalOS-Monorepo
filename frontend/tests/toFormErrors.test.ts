import { AxiosError, type AxiosResponse } from 'axios'
import { expect, test } from 'vitest'

import type { TApiProblem } from '@api/api.types'

import { toFormErrors } from '@hooks/useFormSubmit/useFormSubmit.utils'

const toError = (status: number, data?: TApiProblem) =>
  new AxiosError('Request failed', undefined, undefined, undefined, { data, status } as AxiosResponse)

test('an API error lands on the field it is about', () => {
  const field = { code: 'EMAIL', field: 'email', message: 'Wrong email' }

  expect(toFormErrors(toError(400, { code: 'VALIDATION_ERROR', errors: [field] }))).toEqual({
    email: 'Wrong email',
  })
  expect(toFormErrors(toError(401, { code: 'INVALID_CREDENTIALS', detail: 'No match' }))).toEqual({
    password: 'No match',
  })
  expect(toFormErrors(toError(429, { code: 'RATE_LIMIT_EXCEEDED', detail: 'Too many' }))).toEqual({
    form: 'Too many',
  })
})

test('a server failure and a lost connection never show technical text', () => {
  expect(toFormErrors(toError(502)).form).toMatch(/on our side/)
  expect(toFormErrors(new AxiosError('Network Error')).form).toMatch(/could not reach the server/)
})
