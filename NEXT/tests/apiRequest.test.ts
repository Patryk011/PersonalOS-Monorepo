import { afterEach, beforeEach, expect, expectTypeOf, test, vi } from 'vitest'

import type { TSchemas } from '@services/api/api.types'
import { ApiError } from '@services/api/ApiError'
import { apiRequest } from '@services/api/apiRequest'

const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal('document', { cookie: '' })
})

afterEach(() => {
  fetchMock.mockReset()
  vi.unstubAllGlobals()
})

test('a write fetches the CSRF cookie first and sends it back', async () => {
  fetchMock.mockImplementation(async (url) => {
    if (String(url).endsWith('/auth/csrf')) {
      document.cookie = 'other=1; XSRF-TOKEN=a%2Bb'
    }
    return new Response(null, { status: 204 })
  })

  await expect(apiRequest('post', '/api/v1/auth/logout')).resolves.toBeUndefined()

  expect(fetchMock).toHaveBeenCalledTimes(2)
  const init = fetchMock.mock.calls[1]?.[1]
  expect(init).toMatchObject({ credentials: 'include', method: 'POST' })
  expect(new Headers(init?.headers).get('X-XSRF-TOKEN')).toBe('a+b')
})

test('a read returns the typed body without asking for a CSRF token', async () => {
  fetchMock.mockResolvedValue(Response.json({ name: 'Alex' }))

  const profile = await apiRequest('get', '/api/v1/me')

  expectTypeOf(profile).toEqualTypeOf<TSchemas['UserProfileResponse']>()
  expect(profile.name).toBe('Alex')
  expect(fetchMock).toHaveBeenCalledOnce()
})

test('a problem document becomes an ApiError with its code and fields', async () => {
  const errors = [{ code: 'EMAIL', field: 'email', message: 'Wrong email' }]
  fetchMock.mockResolvedValue(Response.json({ code: 'VALIDATION_ERROR', errors }, { status: 400 }))

  const error = await apiRequest('get', '/api/v1/me').catch((reason: unknown) => reason)

  expect(error).toBeInstanceOf(ApiError)
  expect(error).toMatchObject({ code: 'VALIDATION_ERROR', fieldErrors: errors, status: 400 })
})

test('an error page that is not JSON still becomes an ApiError', async () => {
  fetchMock.mockResolvedValue(new Response('<h1>Bad gateway</h1>', { status: 502 }))

  await expect(apiRequest('get', '/api/v1/me')).rejects.toMatchObject({ code: 'UNKNOWN', status: 502 })
})
