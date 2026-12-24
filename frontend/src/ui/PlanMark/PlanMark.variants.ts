import { cva } from 'class-variance-authority'

import styles from './PlanMark.module.scss'

export const swatchVariants = cva(styles.swatch, {
  variants: {
    kind: { actual: styles.actual, planned: styles.planned },
    tone: {
      finance: styles.finance,
      fitness: styles.fitness,
      focus: styles.focus,
      meditation: styles.meditation,
    },
  },
})
