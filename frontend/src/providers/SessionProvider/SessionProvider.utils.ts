import { apiRequest } from '@services/api/apiRequest'

import type { ISession } from './SessionProvider.types'

export const loadSession = async (): Promise<ISession> => {
  const [profile, settings] = await Promise.all([
    apiRequest('get', '/api/v1/me'),
    apiRequest('get', '/api/v1/me/settings'),
  ])
  return { profile, settings }
}
