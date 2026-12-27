import { cva } from 'class-variance-authority'

import styles from './FocusHistory.module.scss'

export const cellVariants = cva(styles.cell, {
  variants: {
    isPlanned: { true: styles.planned },
    isToday: { true: styles.today },
    level: {
      0: styles.level0,
      1: styles.level1,
      2: styles.level2,
      3: styles.level3,
      4: styles.level4,
    },
  },
})
