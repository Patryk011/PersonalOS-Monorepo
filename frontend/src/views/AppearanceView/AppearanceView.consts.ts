import type { IThemeOption } from './AppearanceView.types'

export const appearanceText = {
  legend: 'Theme',
}

export const themeOptions: ReadonlyArray<IThemeOption> = [
  { label: 'Light', previews: ['light'], value: 'LIGHT' },
  { label: 'Dark', previews: ['dark'], value: 'DARK' },
  { label: 'Same as system', previews: ['light', 'dark'], value: 'SYSTEM' },
]
