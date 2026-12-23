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
    | 'danger'
    | 'finance'
    | 'fitness'
    | 'focus'
    | 'meditation'
    | 'surface'
    | 'surfaceMuted'
    | 'surfaceRaised'
    | 'text'
    | 'textSecondary',
    IThemeColor
  >
  radii: Record<'card' | 'control', TRem>
  sizes: { control: IResponsiveValue<TRem> }
  spacing: Record<12 | 16 | 24 | 32 | 4 | 48 | 64 | 8, TRem>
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
}
