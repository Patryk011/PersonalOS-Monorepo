import Link from 'next/link'

import { Icon } from '@atoms/Icon/Icon'
import { Typography } from '@atoms/Typography/Typography'

import type { TButtonProps } from './Button.types'
import { buttonVariants } from './Button.variants'

import styles from './Button.module.scss'

export const Button = ({
  children,
  className,
  icon,
  isIconOnly,
  isSmall,
  variant = 'primary',
  ...props
}: TButtonProps) => {
  const buttonClassName = buttonVariants({ className, isIconOnly, isSmall, variant })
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
      <Link {...props} className={buttonClassName}>
        {content}
      </Link>
    )
  }

  return (
    <button type="button" {...props} className={buttonClassName}>
      {content}
    </button>
  )
}
