import { joinClassNames } from '@utils/joinClassNames/joinClassNames'
import { toDataAttributes } from '@utils/toDataAttributes/toDataAttributes'

import type { ITypographyProps } from './Typography.types'

import styles from './Typography.module.scss'

export const Typography = ({
  as: Element = 'span',
  className,
  hasTabularNumbers,
  tone,
  variant,
  ...props
}: ITypographyProps) => (
  <Element
    {...props}
    {...toDataAttributes({ tabular: hasTabularNumbers, tone })}
    className={joinClassNames(styles.typography, styles[variant], className)}
  />
)
