import { cva } from 'class-variance-authority'

import styles from './MonthGrid.module.scss'

export const dayVariants = cva(styles.day, {
  variants: { isOutside: { true: styles.outside }, isToday: { true: styles.today } },
})
