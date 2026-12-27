import { baseUrl } from './apiRequest.consts'

const readCsrfToken = () => {
  const cookie = document.cookie.split('; ').find((entry) => entry.startsWith('XSRF-TOKEN='))
  return cookie && decodeURIComponent(cookie.slice('XSRF-TOKEN='.length))
}

export const getCsrfToken = async () => {
  if (!readCsrfToken()) {
    await fetch(`${baseUrl}/api/v1/auth/csrf`, { credentials: 'include' })
  }
  return readCsrfToken() ?? ''
}

export const toQuery = (input: object) =>
  new URLSearchParams(Object.entries(input).map(([name, value]) => [name, String(value)])).toString()

export const toFilledPath = (path: string, ids: ReadonlyArray<string> | string) =>
  [ids].flat().reduce((filled, id) => filled.replace(/\{\w+\}/, () => id), path)
