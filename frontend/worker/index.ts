interface IEnv {
  API_RATE_LIMIT: { limit: (options: { key: string }) => Promise<{ success: boolean }> }
  BACKEND_URL: string
}

const tooManyRequests = {
  code: 'RATE_LIMIT_EXCEEDED',
  detail: 'Too many requests. Wait a minute and try again.',
  status: 429,
  title: 'Too many requests',
}

/** The API shares the address of the web app, because its cookies only work on one address. */
const worker = {
  async fetch(request: Request, { API_RATE_LIMIT, BACKEND_URL }: IEnv): Promise<Response> {
    // shortcut: people behind one IP address share the limit, count per account when registration opens
    const { success } = await API_RATE_LIMIT.limit({ key: request.headers.get('cf-connecting-ip') ?? '' })
    if (!success) {
      return Response.json(tooManyRequests, {
        headers: { 'content-type': 'application/problem+json', 'retry-after': '60' },
        status: tooManyRequests.status,
      })
    }

    const { pathname, search } = new URL(request.url)
    return fetch(new Request(new URL(pathname + search, BACKEND_URL), request))
  },
}

export default worker
