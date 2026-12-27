import type { TAppModule } from '@providers/SessionProvider/SessionProvider.types'

import type { TStep } from './OnboardingView.types'

export const toSteps = (enabledModules: ReadonlyArray<TAppModule>): ReadonlyArray<TStep> => [
  'areas',
  'day',
  ...(enabledModules.includes('FOCUS') ? ['focus' as const] : []),
  ...(enabledModules.includes('FINANCE') ? ['money' as const] : []),
]
