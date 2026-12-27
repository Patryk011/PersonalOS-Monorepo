import type { HTMLAttributes } from 'react'

export type TTypographyElement = 'dd' | 'div' | 'dt' | 'h1' | 'h2' | 'h3' | 'label' | 'output' | 'p' | 'span' | 'time'

export type TTypographyVariant =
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
  | 'timerSm'

export interface ITypographyProps extends HTMLAttributes<HTMLElement> {
  as?: TTypographyElement
  hasTabularNumbers?: boolean
  htmlFor?: string
  tone?: 'secondary'
  variant: TTypographyVariant
}
