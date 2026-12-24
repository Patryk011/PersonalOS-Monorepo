import { cva } from 'class-variance-authority'

import styles from './PageHeader.module.scss'

export const actionsVariants = cva(styles.actions, {
  variants: { isSubpage: { true: styles.actionsFromTablet } },
})

export const dateVariants = cva(styles.date, {
  variants: { isSubpage: { true: styles.fromTablet } },
})
