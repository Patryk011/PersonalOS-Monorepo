import type { TApiBody, TApiMethod, TApiPath, TApiResult } from './api.types'
import { baseUrl } from './apiRequest.consts'
import { getCsrfToken } from './apiRequest.utils'
import { CApiError } from './CApiError'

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
    throw new CApiError(response.status, await response.json().catch(() => undefined))
  }

  const text = await response.text()
  return text ? JSON.parse(text) : (undefined as TApiResult<TMethod, TPath>)
}
