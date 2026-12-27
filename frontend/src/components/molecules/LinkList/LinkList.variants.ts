import { cva } from 'class-variance-authority'

import styles from './LinkList.module.scss'

export const linkListVariants = cva(styles.linkList, {
  variants: { isMenuFromTablet: { true: styles.menuFromTablet } },
})
