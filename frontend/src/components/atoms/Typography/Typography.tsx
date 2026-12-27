import type { ITypographyProps } from './Typography.types'
import { typographyVariants } from './Typography.variants'

export const Typography = ({
  as: Element = 'span',
  className,
  hasTabularNumbers,
  tone,
  variant,
  ...props
}: ITypographyProps) => (
  <Element {...props} className={typographyVariants({ className, hasTabularNumbers, tone, variant })} />
)
