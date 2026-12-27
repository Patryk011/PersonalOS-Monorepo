import { cva } from 'class-variance-authority'

import styles from './BottomNav.module.scss'

export const bottomNavItemVariants = cva(styles.item, {
  variants: { isFocus: { true: styles.focus } },
})
