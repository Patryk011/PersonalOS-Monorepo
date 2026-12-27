import { cva } from 'class-variance-authority'

import styles from './FocusTracker.module.scss'

export const cellVariants = cva(styles.cell, {
  variants: {
    isOutlined: { true: styles.outlined },
    isPlanned: { true: styles.planned },
    level: {
      0: styles.level0,
      1: styles.level1,
      2: styles.level2,
      3: styles.level3,
      4: styles.level4,
    },
  },
})

export const trackerVariants = cva(styles.tracker, { variants: { isYear: { true: styles.year } } })
