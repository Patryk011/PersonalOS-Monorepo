import { getMe, getSettings } from '@api/me/me.api'

import type { ISession } from './SessionProvider.types'

export const loadSession = async (): Promise<ISession> => {
  const [profile, settings] = await Promise.all([getMe(), getSettings()])
  return { profile, settings }
}
