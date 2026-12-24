import type { TSettings } from '@providers/SessionProvider/SessionProvider.types'

export interface IThemeOption {
  label: string
  previews: ReadonlyArray<'dark' | 'light'>
  value: TSettings['theme']
}
