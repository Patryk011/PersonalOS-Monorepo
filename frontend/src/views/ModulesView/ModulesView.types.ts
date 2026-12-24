import type { TAppModule } from '@providers/SessionProvider/SessionProvider.types'

import type { TIconName, TModuleTone } from '@ui/Icon/Icon.types'

export interface IModuleSetting {
  icon: TIconName
  label: string
  module: TAppModule
  tone: TModuleTone
}
