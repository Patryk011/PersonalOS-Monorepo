import { cva } from 'class-variance-authority'

import styles from './WorkoutLedger.module.scss'

export const rowVariants = cva(styles.row, { variants: { isShown: { true: styles.shown } } })
