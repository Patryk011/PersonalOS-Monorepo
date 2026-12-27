import type { TSettings } from '@providers/SessionProvider/SessionProvider.types'

export type TStep = 'areas' | 'day' | 'focus' | 'money'

export interface IStepProps<TValues> {
  onSave: (values: TValues) => Promise<void>
  onSkip: () => void
  settings: TSettings
  submitLabel: string
}
