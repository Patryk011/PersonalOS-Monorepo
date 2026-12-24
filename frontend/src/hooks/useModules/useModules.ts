import type { TAppModule } from '@providers/SessionProvider/SessionProvider.types'

import { useSession } from '../useSession/useSession'

export const useModules = () => {
  const enabledModules = useSession()?.data?.settings.enabledModules

  const isEnabled = (module?: TAppModule) => !module || !enabledModules || enabledModules.includes(module)

  return { isEnabled }
}
