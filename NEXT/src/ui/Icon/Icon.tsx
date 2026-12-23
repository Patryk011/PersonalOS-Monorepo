import sprite from '@assets/icons/sprite.svg'

import { joinClassNames } from '@utils/joinClassNames/joinClassNames'
import { toDataAttributes } from '@utils/toDataAttributes/toDataAttributes'

import type { IIconProps } from './Icon.types'

import styles from './Icon.module.scss'

export const Icon = ({ className, name, size = 'md', tone, ...props }: IIconProps) => (
  <svg
    aria-hidden="true"
    {...props}
    {...toDataAttributes({ size, tone })}
    className={joinClassNames(styles.icon, className)}
  >
    <use href={`${sprite.src}#${name}`} />
  </svg>
)
