import type { TApiBody, TApiMethod, TApiPath, TApiResult } from './api.types'
import { CApiError } from './CApiError'

const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080'

const readCsrfToken = () => {
  const cookie = document.cookie.split('; ').find((entry) => entry.startsWith('XSRF-TOKEN='))
  return cookie && decodeURIComponent(cookie.slice('XSRF-TOKEN='.length))
}

const getCsrfToken = async () => {
  if (!readCsrfToken()) {
    await fetch(`${baseUrl}/api/v1/auth/csrf`, { credentials: 'include' })
  }
  return readCsrfToken() ?? ''
}

export const apiRequest = async <TMethod extends TApiMethod, TPath extends TApiPath<TMethod>>(
  method: TMethod,
  path: TPath,
  ...[body]: TApiBody<TMethod, TPath> extends undefined ? [] : [body: TApiBody<TMethod, TPath>]
): Promise<TApiResult<TMethod, TPath>> => {
  const headers = new Headers({ Accept: 'application/json, application/problem+json' })
  if (body) {
    headers.set('Content-Type', 'application/json')
  }
  if (method !== 'get') {
    headers.set('X-XSRF-TOKEN', await getCsrfToken())
  }

  const response = await fetch(`${baseUrl}${path}`, {
    body: body && JSON.stringify(body),
    credentials: 'include',
    headers,
    method: method.toUpperCase(),
  })

  if (!response.ok) {
    // A proxy in front of the API can answer with HTML instead of a problem document.
    throw new CApiError(response.status, await response.json().catch(() => undefined))
  }

  const text = await response.text()
  // TypeScript cannot tell that an empty response means the endpoint has no JSON result.
  return text ? JSON.parse(text) : (undefined as TApiResult<TMethod, TPath>)
}
