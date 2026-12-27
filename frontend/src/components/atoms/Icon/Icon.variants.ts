import { cva } from 'class-variance-authority'

import styles from './Icon.module.scss'

export const iconVariants = cva(styles.icon, {
  variants: {
    size: { md: styles.md, sm: styles.sm },
    tone: {
      finance: styles.finance,
      fitness: styles.fitness,
      focus: styles.focus,
      meditation: styles.meditation,
    },
  },
})
