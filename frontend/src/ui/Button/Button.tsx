import Link from 'next/link'

import { joinClassNames } from '@utils/joinClassNames/joinClassNames'
import { toDataAttributes } from '@utils/toDataAttributes/toDataAttributes'

import { Icon } from '@ui/Icon/Icon'
import { Typography } from '@ui/Typography/Typography'

import type { TButtonProps } from './Button.types'

import styles from './Button.module.scss'

export const Button = ({ children, className, icon, isIconOnly, variant = 'primary', ...props }: TButtonProps) => {
  const shared = {
    ...toDataAttributes({ 'icon-only': isIconOnly, variant }),
    className: joinClassNames(styles.button, className),
  }
  const content = (
    <>
      {icon && <Icon name={icon} size={isIconOnly ? 'md' : 'sm'} />}
      <Typography className={isIconOnly ? styles.hiddenLabel : undefined} variant="labelMd">
        {children}
      </Typography>
    </>
  )

  if (props.href !== undefined) {
    return (
      <Link {...props} {...shared}>
        {content}
      </Link>
    )
  }

  return (
    <button type="button" {...props} {...shared}>
      {content}
    </button>
  )
}
