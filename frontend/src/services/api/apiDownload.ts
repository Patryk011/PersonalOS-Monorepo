import type { TApiPath } from './api.types'
import { baseUrl } from './apiRequest.consts'
import { CApiError } from './CApiError'

export const apiDownload = async (path: TApiPath<'get'>) => {
  const response = await fetch(`${baseUrl}${path}`, { credentials: 'include' })
  if (!response.ok) {
    throw new CApiError(response.status, await response.json().catch(() => undefined))
  }
  return response.blob()
}
