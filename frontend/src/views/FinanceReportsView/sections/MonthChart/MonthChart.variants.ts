import { cva } from 'class-variance-authority'

import styles from './MonthChart.module.scss'

export const monthVariants = cva(styles.month, { variants: { isOnPhone: { false: styles.wide } } })
