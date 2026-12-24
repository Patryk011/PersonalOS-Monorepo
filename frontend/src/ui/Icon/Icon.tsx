import sprite from '@assets/icons/sprite.svg'

import type { IIconProps } from './Icon.types'
import { iconVariants } from './Icon.variants'

export const Icon = ({ className, name, size = 'md', tone, ...props }: IIconProps) => (
  <svg aria-hidden="true" {...props} className={iconVariants({ className, size, tone })}>
    <use href={`${sprite.src}#${name}`} />
  </svg>
)
