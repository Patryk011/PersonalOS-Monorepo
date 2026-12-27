import { cva } from 'class-variance-authority'

import styles from './PlanBar.module.scss'

export const planBarVariants = cva(styles.planBar, {
  variants: {
    direction: { horizontal: styles.horizontal, upward: styles.upward, vertical: styles.vertical },
    isSkipped: { true: styles.skipped },
    size: { lg: styles.lg },
    tone: {
      finance: styles.finance,
      fitness: styles.fitness,
      focus: styles.focus,
      meditation: styles.meditation,
    },
  },
})
