import { cva } from 'class-variance-authority'

import styles from './PlannedExercises.module.scss'

export const toggleVariants = cva(styles.toggle, { variants: { isOpen: { true: styles.isOpen } } })
