import { cva } from 'class-variance-authority'

import styles from './TaskList.module.scss'

export const taskVariants = cva(styles.task, {
  variants: { isLifted: { true: styles.lifted } },
})
