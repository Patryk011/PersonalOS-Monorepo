import { cva } from 'class-variance-authority'

import styles from './DotChart.module.scss'

export const dotVariants = cva(styles.dot, {
  defaultVariants: { isPlanned: false },
  variants: { isPlanned: { false: styles.actual, true: styles.planned } },
})
