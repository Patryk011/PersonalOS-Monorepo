import { cva } from 'class-variance-authority'

import styles from './TrainingWeek.module.scss'

export const dateVariants = cva(undefined, { variants: { isToday: { true: styles.today } } })
