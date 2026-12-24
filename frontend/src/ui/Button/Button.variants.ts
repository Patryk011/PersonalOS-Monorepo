import { cva } from 'class-variance-authority'

import styles from './Button.module.scss'

export const buttonVariants = cva(styles.button, {
  variants: {
    isIconOnly: { true: styles.iconOnly },
    variant: {
      destructive: styles.destructive,
      ghost: styles.ghost,
      primary: styles.primary,
      secondary: styles.secondary,
    },
  },
})
