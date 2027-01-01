import { getGoogleIdToken } from './googleIdToken'

interface IRateLimit {
  limit: (options: { key: string }) => Promise<{ success: boolean }>
}

interface IEnv {
  API_RATE_LIMIT: IRateLimit
  BACKEND_URL: string
  GOOGLE_SERVICE_ACCOUNT_KEY?: string
  SIGN_IN_RATE_LIMIT: IRateLimit
}

const tooManyRequests = {
  code: 'RATE_LIMIT_EXCEEDED',
  detail: 'Too many requests. Wait a minute and try again.',
  status: 429,
  title: 'Too many requests',
}

const signRequest = async ({ headers }: Request, { BACKEND_URL, GOOGLE_SERVICE_ACCOUNT_KEY }: IEnv) => {
  if (GOOGLE_SERVICE_ACCOUNT_KEY) {
    const token = await getGoogleIdToken(GOOGLE_SERVICE_ACCOUNT_KEY, new URL(BACKEND_URL).origin)
    headers.set('x-serverless-authorization', `Bearer ${token}`)
  }
}

/** The API shares the address of the web app, because its cookies only work on one address. */
const worker = {
  async fetch(request: Request, env: IEnv): Promise<Response> {
    const { pathname, search } = new URL(request.url)
    const clientIp = request.headers.get('cf-connecting-ip') ?? ''

    // Checking a password is slow on purpose, so a flood of sign-ins costs far more than other requests.
    const isSignIn = request.method === 'POST' && decodeURIComponent(pathname).startsWith('/api/v1/auth/')
    const { success } = await (isSignIn ? env.SIGN_IN_RATE_LIMIT : env.API_RATE_LIMIT).limit({ key: clientIp })
    if (!success) {
      return Response.json(tooManyRequests, {
        headers: { 'content-type': 'application/problem+json', 'retry-after': '60' },
        status: tooManyRequests.status,
      })
    }

    const backendRequest = new Request(new URL(pathname + search, env.BACKEND_URL), request)
    backendRequest.headers.set('x-client-ip', clientIp)
    await signRequest(backendRequest, env)
    return fetch(backendRequest)
  },

  // shortcut: one call a day at 18:00 UTC for everybody, add calls when people live in distant time zones.
  async scheduled(_controller: unknown, env: IEnv) {
    const request = new Request(new URL('/internal/daily-reminder', env.BACKEND_URL), { method: 'POST' })
    await signRequest(request, env)
    const response = await fetch(request)
    if (!response.ok) {
      throw new Error(`The daily reminder failed: ${response.status}`)
    }
  },
}

export default worker
