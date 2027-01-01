import { generateKeyPairSync, verify } from 'node:crypto'
import { afterEach, expect, test, vi } from 'vitest'

import worker from '../worker/index'

const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
const serviceAccountKey = JSON.stringify({
  client_email: 'worker@example.iam.gserviceaccount.com',
  private_key: privateKey.export({ format: 'pem', type: 'pkcs8' }),
  token_uri: 'https://google.example/token',
})

const createLimit = (success = true) => ({ limit: vi.fn().mockResolvedValue({ success }) })

const createEnv = () => ({
  API_RATE_LIMIT: createLimit(),
  BACKEND_URL: 'https://api.example',
  SIGN_IN_RATE_LIMIT: createLimit(),
})

const createRequest = (path: string, init?: RequestInit) =>
  new Request(`https://app.example${path}`, {
    ...init,
    headers: { 'cf-connecting-ip': '203.0.113.7', 'x-client-ip': 'forged', 'x-serverless-authorization': 'forged' },
  })

const mockFetch = (respond: (request: Request) => Response) => {
  const fetchMock = vi.fn(async (...args: Parameters<typeof fetch>) => respond(new Request(...args)))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

test('a request within the limit reaches the backend with the real IP address of the client', async () => {
  const env = createEnv()
  mockFetch(({ headers, url }) => new Response(`${url} ${headers.get('x-client-ip')}`))

  const response = await worker.fetch(createRequest('/api/v1/me?full=1'), env)

  expect(await response.text()).toBe('https://api.example/api/v1/me?full=1 203.0.113.7')
  expect(env.API_RATE_LIMIT.limit).toHaveBeenCalledWith({ key: '203.0.113.7' })
})

test('a request over the limit never reaches the backend', async () => {
  const backend = mockFetch(() => new Response('ok'))

  const response = await worker.fetch(createRequest('/api/v1/me'), {
    ...createEnv(),
    API_RATE_LIMIT: createLimit(false),
  })

  expect(response.status).toBe(429)
  expect(response.headers.get('retry-after')).toBe('60')
  expect(await response.json()).toMatchObject({ code: 'RATE_LIMIT_EXCEEDED' })
  expect(backend).not.toHaveBeenCalled()
})

test.each(['/api/v1/auth/login', '/api/v1/%61uth/login'])('%s has the lower limit of sign-ins', async (path) => {
  const backend = mockFetch(() => new Response('ok'))
  const env = { ...createEnv(), SIGN_IN_RATE_LIMIT: createLimit(false) }

  expect((await worker.fetch(createRequest(path, { method: 'POST' }), env)).status).toBe(429)
  expect((await worker.fetch(createRequest('/api/v1/auth/csrf'), env)).status).toBe(200)
  expect(backend).toHaveBeenCalledTimes(1)
})

test('the backend gets a token signed with the service account key, renewed before it expires', async () => {
  vi.useFakeTimers({ now: new Date('2027-01-01T12:00:00Z'), toFake: ['Date'] })
  const assertions: Array<string> = []
  const tokens: Array<null | string> = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (...args: Parameters<typeof fetch>) => {
      const request = new Request(...args)
      if (request.url === 'https://google.example/token') {
        assertions.push(new URLSearchParams(await request.text()).get('assertion') ?? '')
        return Response.json({ id_token: `token-${assertions.length}` })
      }
      tokens.push(request.headers.get('x-serverless-authorization'))
      return new Response('ok')
    }),
  )
  const env = { ...createEnv(), GOOGLE_SERVICE_ACCOUNT_KEY: serviceAccountKey }

  await worker.fetch(createRequest('/api/v1/me'), env)
  await worker.fetch(createRequest('/api/v1/me'), env)
  vi.setSystemTime(new Date('2027-01-01T12:56:00Z'))
  await worker.fetch(createRequest('/api/v1/me'), env)

  expect(tokens).toEqual(['Bearer token-1', 'Bearer token-1', 'Bearer token-2'])
  const [header = '', claims = '', signature = ''] = assertions[0]?.split('.') ?? []
  expect(verify('sha256', Buffer.from(`${header}.${claims}`), publicKey, Buffer.from(signature, 'base64url'))).toBe(
    true,
  )
  expect(JSON.parse(Buffer.from(claims, 'base64url').toString())).toMatchObject({
    aud: 'https://google.example/token',
    iss: 'worker@example.iam.gserviceaccount.com',
    target_audience: 'https://api.example',
  })
})

test('a refused service account key stops the request', async () => {
  const backend = mockFetch(() => new Response('invalid_grant', { status: 400 }))
  const key = serviceAccountKey.replace('worker@', 'removed@')

  await expect(
    worker.fetch(createRequest('/api/v1/me'), { ...createEnv(), GOOGLE_SERVICE_ACCOUNT_KEY: key }),
  ).rejects.toThrow('invalid_grant')
  expect(backend).toHaveBeenCalledTimes(1)
})

test('the daily call goes to the backend with a token and fails aloud', async () => {
  let status = 204
  const requests: Array<unknown> = []
  mockFetch(({ headers, method, url }) => {
    if (url === 'https://google.example/token') {
      return Response.json({ id_token: 'token' })
    }
    requests.push([method, url, headers.get('x-serverless-authorization')])
    return new Response(null, { status })
  })
  const env = { ...createEnv(), GOOGLE_SERVICE_ACCOUNT_KEY: serviceAccountKey.replace('worker@', 'daily@') }

  await worker.scheduled(undefined, env)
  expect(requests).toEqual([['POST', 'https://api.example/internal/daily-reminder', 'Bearer token']])

  status = 500
  await expect(worker.scheduled(undefined, env)).rejects.toThrow('500')
})
