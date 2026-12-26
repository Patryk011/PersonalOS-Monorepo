import { cva } from 'class-variance-authority'

import styles from './WeekGrid.module.scss'

export const dayLinkVariants = cva(styles.dayLink, {
  variants: { isToday: { true: styles.today } },
})
