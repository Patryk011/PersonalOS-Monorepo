import { cva } from 'class-variance-authority'

import styles from './HabitCard.module.scss'

export const dayMarkVariants = cva(styles.mark, {
  variants: {
    status: {
      DONE: styles.done,
      MISSED: styles.missed,
      OFF: styles.off,
      PENDING: styles.pending,
      SKIPPED: styles.skipped,
    },
  },
})
