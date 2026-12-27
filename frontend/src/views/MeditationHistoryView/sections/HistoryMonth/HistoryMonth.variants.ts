import { cva } from 'class-variance-authority'

import styles from './HistoryMonth.module.scss'

export const dayVariants = cva(styles.day, { variants: { isToday: { true: styles.today } } })
