import { cva } from 'class-variance-authority'

import styles from './PlanBar.module.scss'

export const planBarVariants = cva(styles.planBar, {
  variants: {
    direction: { horizontal: styles.horizontal, vertical: styles.vertical },
    isSkipped: { true: styles.skipped },
    tone: {
      finance: styles.finance,
      fitness: styles.fitness,
      focus: styles.focus,
      meditation: styles.meditation,
    },
  },
})
