import type { TSchemas } from '@api/api.types'

import type { TDemoRoutes } from '../demoServer.types'
import { applyChanges } from '../demoServer.utils'

export const accountRoutes: TDemoRoutes = {
  'GET /audio-tracks': (): TSchemas['AudioLibraryResponse'] => ({ expiresAt: '9999-12-31T00:00:00Z', tracks: [] }),
  'GET /me': ({ state }) => state.profile,
  'GET /me/settings': ({ state }) => state.settings,
  'GET /push-subscriptions': (): TSchemas['PushConfigResponse'] => ({ publicKey: null }),
  'PATCH /me': ({ state }, body: TSchemas['UpdateProfileRequest']) => applyChanges(state.profile, body),
  'PATCH /me/settings': ({ state: { settings } }, { notifications, ...changes }: TSchemas['UpdateSettingsRequest']) => {
    applyChanges(settings.notifications, notifications ?? {})
    return applyChanges(settings, changes)
  },
}
