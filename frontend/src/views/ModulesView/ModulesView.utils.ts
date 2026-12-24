import type { TAppModule } from '@providers/SessionProvider/SessionProvider.types'

export const toggleModule = (enabledModules: ReadonlyArray<TAppModule>, module: TAppModule, isEnabled: boolean) => {
  const others = enabledModules.filter((enabled) => enabled !== module)
  return isEnabled ? [...others, module] : others
}
