import { afterEach, expect, test, vi } from 'vitest'

const fetchMock = vi.hoisted(() => {
  const mock = vi.fn<typeof fetch>()
  vi.stubGlobal('fetch', mock)
  vi.stubGlobal('window', { location: { href: 'http://localhost:3000/' } })
  vi.stubGlobal('document', { cookie: '' })
  vi.stubGlobal('sessionStorage', { getItem: () => null })
  return mock
})

import { logout } from '@api/auth/auth.api'
import { axiosInstance, getApiProblem } from '@api/axiosInstance/axiosInstance'
import { getMe } from '@api/me/me.api'

axiosInstance.defaults.adapter = 'fetch'

const readRequest = (index: number) => {
  const [input, init] = fetchMock.mock.calls[index] ?? ['']
  return new Request(input, init)
}

afterEach(() => {
  fetchMock.mockReset()
})

test('a write fetches the CSRF cookie first and sends it back', async () => {
  fetchMock.mockImplementation(async (input) => {
    if (new Request(input).url.endsWith('/auth/csrf')) {
      document.cookie = 'other=1; XSRF-TOKEN=a%2Bb'
    }
    return new Response(null, { status: 204 })
  })

  await expect(logout()).resolves.toBeUndefined()

  expect(fetchMock).toHaveBeenCalledTimes(2)
  const request = readRequest(1)
  expect(request.method).toBe('POST')
  expect(request.credentials).toBe('include')
  expect(request.headers.get('X-XSRF-TOKEN')).toBe('a+b')
})

test('a read returns the body and sends no CSRF token', async () => {
  fetchMock.mockResolvedValue(Response.json({ name: 'Alex' }))

  await expect(getMe()).resolves.toEqual({ name: 'Alex' })

  expect(fetchMock).toHaveBeenCalledOnce()
  expect(readRequest(0).headers.has('X-XSRF-TOKEN')).toBe(false)
})

test('a problem document keeps its code, fields and status', async () => {
  const errors = [{ code: 'EMAIL', field: 'email', message: 'Wrong email' }]
  fetchMock.mockResolvedValue(Response.json({ code: 'VALIDATION_ERROR', errors }, { status: 400 }))

  const problem = getApiProblem(await getMe().catch((error: unknown) => error))

  expect(problem).toMatchObject({ code: 'VALIDATION_ERROR', errors, status: 400 })
})

test('a lost connection has no problem document', async () => {
  fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))

  expect(getApiProblem(await getMe().catch((error: unknown) => error))).toBeNull()
})
