import { afterEach, expect, test, vi } from 'vitest'

import worker from '../worker/index'

const askApi = (success: boolean) => {
  const limit = vi.fn().mockResolvedValue({ success })
  const request = new Request('https://app.example/api/v1/me?full=1', {
    headers: { 'cf-connecting-ip': '203.0.113.7' },
  })
  const response = worker.fetch(request, { API_RATE_LIMIT: { limit }, BACKEND_URL: 'https://api.example' })
  return { limit, response }
}

afterEach(() => vi.unstubAllGlobals())

test('a request within the limit of its IP address reaches the backend', async () => {
  const backend = vi.fn().mockResolvedValue(new Response('ok'))
  vi.stubGlobal('fetch', backend)

  const { limit, response } = askApi(true)

  expect(await (await response).text()).toBe('ok')
  expect(limit).toHaveBeenCalledWith({ key: '203.0.113.7' })
  expect(backend.mock.calls[0]?.[0].url).toBe('https://api.example/api/v1/me?full=1')
})

test('a request over the limit never reaches the backend', async () => {
  const backend = vi.fn()
  vi.stubGlobal('fetch', backend)

  const response = await askApi(false).response

  expect(response.status).toBe(429)
  expect(response.headers.get('retry-after')).toBe('60')
  expect(await response.json()).toMatchObject({ code: 'RATE_LIMIT_EXCEEDED' })
  expect(backend).not.toHaveBeenCalled()
})
