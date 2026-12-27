import { cva } from 'class-variance-authority'

import styles from './WorkoutJournal.module.scss'

export const listVariants = cva(styles.list, { variants: { isChosen: { true: styles.fromDesktop } } })

export const detailVariants = cva(styles.detail, { variants: { isChosen: { false: styles.fromDesktop } } })
