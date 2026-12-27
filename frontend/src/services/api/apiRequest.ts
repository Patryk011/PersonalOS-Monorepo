import type { TApiArguments, TApiMethod, TApiPath, TApiResult } from './api.types'
import { baseUrl } from './apiRequest.consts'
import { getCsrfToken, toFilledPath, toQuery } from './apiRequest.utils'
import { CApiError } from './CApiError'

export const apiRequest = async <TMethod extends TApiMethod, TPath extends TApiPath<TMethod>>(
  method: TMethod,
  path: TPath,
  ...[input, ids = '']: TApiArguments<TMethod, TPath>
): Promise<TApiResult<TMethod, TPath>> => {
  const isRead = method === 'get'
  const body = isRead ? undefined : input
  const query = isRead && input ? `?${toQuery(input)}` : ''
  const headers = new Headers({ Accept: 'application/json, application/problem+json' })
  if (body) {
    headers.set('Content-Type', 'application/json')
  }
  if (!isRead) {
    headers.set('X-XSRF-TOKEN', await getCsrfToken())
  }

  const response = await fetch(`${baseUrl}${toFilledPath(path, ids)}${query}`, {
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
