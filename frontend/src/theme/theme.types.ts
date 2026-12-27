export type THexColor = `#${string}`
export type TRem = `${number}rem`

export interface IThemeColor {
  dark: THexColor
  light: THexColor
}

export interface IResponsiveValue<TValue extends number | string> {
  base: TValue
  md?: TValue
  xl?: TValue
}

export interface ITypographyVariant {
  fontSize: IResponsiveValue<TRem>
  fontWeight: number
  letterSpacing: `${number}em`
  lineHeight: IResponsiveValue<TRem>
}

export interface ITheme {
  breakpoints: Record<'lg' | 'md' | 'sm' | 'xl', number>
  colors: Record<
    | 'background'
    | 'border'
    | 'borderStrong'
    | 'control'
    | 'danger'
    | 'finance'
    | 'fitness'
    | 'focus'
    | 'meditation'
    | 'scrim'
    | 'shadow'
    | 'surface'
    | 'surfaceMuted'
    | 'surfaceRaised'
    | 'text'
    | 'textSecondary',
    IThemeColor
  >
  opacities: Record<'disabled', number>
  radii: Record<'bar' | 'card' | 'control' | 'panel', TRem>
  sizes: { control: IResponsiveValue<TRem> }
  spacing: Record<10 | 12 | 16 | 160 | 20 | 24 | 28 | 32 | 4 | 40 | 44 | 48 | 56 | 6 | 64 | 8, TRem>
  transitions: { default: string }
  typography: {
    fontFamilies: { body: string }
    variants: Record<
      | 'bodyMd'
      | 'bodySm'
      | 'headingLg'
      | 'headingMd'
      | 'headingSm'
      | 'headingXl'
      | 'labelMd'
      | 'labelSm'
      | 'timerLg'
      | 'timerMd'
      | 'timerSm',
      ITypographyVariant
    >
  }
  zIndices: Record<'skipLink', number>
}
