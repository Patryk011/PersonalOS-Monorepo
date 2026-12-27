import type { ButtonHTMLAttributes, ReactNode } from 'react'

import type { LinkProps } from 'next/link'

import type { TIconName } from '@atoms/Icon/Icon.types'

export type TButtonVariant = 'destructive' | 'ghost' | 'primary' | 'secondary'

interface IButtonBaseProps {
  children: ReactNode
  className?: string
  icon?: TIconName
  isIconOnly?: boolean
  isSmall?: boolean
  variant?: TButtonVariant
}

interface IButtonElementProps extends IButtonBaseProps, Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  href?: undefined
}

interface IButtonLinkProps extends IButtonBaseProps {
  href: LinkProps['href']
}

export type TButtonProps = IButtonElementProps | IButtonLinkProps
